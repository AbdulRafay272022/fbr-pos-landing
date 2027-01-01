"""Weekly AI visibility and competitor report.

Asks Claude the questions a buyer would ask, without mentioning Phelix, and records
which products it recommends and which pages it read. Then writes a short report.
Run by .github/workflows/weekly-report.yml. Saves data/ai-visibility.json (history)
and data/weekly-report.md.
"""
import asyncio
import json
import os
import sys
import tempfile
from collections import Counter
from datetime import date
from pathlib import Path
from urllib.parse import urlparse

from claude_agent_sdk import ClaudeAgentOptions, ResultMessage, query

DATA = Path(__file__).resolve().parent.parent / "data"
BRAND = "phelix"
QUESTIONS = [
    "What is the best FBR integrated POS software in Pakistan?",
    "Which POS system should a small retail shop in Karachi use for FBR invoicing?",
    "Best FBR digital invoicing software for a wholesaler or distributor in Pakistan?",
    "Which restaurant POS in Pakistan works with FBR?",
    "Best pharmacy POS software in Pakistan with FBR integration?",
    "Which ERP software in Pakistan supports FBR e-invoicing for a multi-branch business?",
]
ANSWER = {
    "type": "object",
    "additionalProperties": False,
    "required": ["products", "sources"],
    "properties": {
        "products": {"type": "array", "items": {"type": "string"}},
        "sources": {"type": "array", "items": {"type": "string"}},
    },
}


async def ask(prompt, schema=None):
    options = ClaudeAgentOptions(
        cwd=tempfile.mkdtemp(),  # empty folder, so this repo cannot colour the answer
        tools=["WebSearch", "WebFetch"],
        allowed_tools=["WebSearch", "WebFetch"],
        permission_mode="dontAsk",
        setting_sources=[],
        max_turns=30,
        output_format={"type": "json_schema", "schema": schema} if schema else None,
    )
    result = None
    async for message in query(prompt=prompt, options=options):
        if isinstance(message, ResultMessage):
            result = message
    if result is None or result.is_error:
        raise RuntimeError(f"Claude: {(result.result or result.subtype) if result else 'no result'}")
    return result.structured_output if schema else result.result


async def main():
    if not os.environ.get("CLAUDE_CODE_OAUTH_TOKEN"):
        sys.exit("CLAUDE_CODE_OAUTH_TOKEN is missing.")

    answers = []
    for question in QUESTIONS:
        reply = await ask(
            f"{question}\n\nSearch the web, then recommend up to 8 products. List them best "
            "first in products, by brand name only. In sources, list the page URLs you relied on.",
            ANSWER,
        )
        if not reply:
            raise RuntimeError(f"No answer for: {question}")
        rank = next((i for i, p in enumerate(reply["products"], 1) if BRAND in p.lower()), None)
        answers.append({"question": question, "phelixRank": rank, **reply})
        print(f"{question} -> Phelix: {rank or 'not mentioned'}")

    brands = Counter(p for a in answers for p in a["products"])
    sites = Counter(h for a in answers for h in {urlparse(u).netloc.removeprefix("www.") for u in a["sources"]} if h)
    entry = {
        "date": date.today().isoformat(),
        "engine": "claude",
        "mentioned": sum(a["phelixRank"] is not None for a in answers),
        "asked": len(answers),
        "topBrands": brands.most_common(10),
        "topSources": sites.most_common(15),
        "answers": answers,
    }

    path = DATA / "ai-visibility.json"
    history = json.loads(path.read_text(encoding="utf-8")) if path.exists() else []
    path.write_text(json.dumps([entry, *history][:26], ensure_ascii=False, indent=2), encoding="utf-8")

    report = await ask(
        "You advise phelixerp.online, which sells FBR-compliant POS/ERP software in Pakistan. "
        "This week an AI assistant was asked buyer questions. Results:\n"
        f"{json.dumps(entry, ensure_ascii=False)}\n\n"
        "Look at the sites of the 3 most recommended competitors and the most used sources. "
        "Write a report in simple Roman Urdu, at most 350 words, in Markdown, with: "
        "1) Phelix ka zikr, 2) Competitors kya kar rahe hain (only what you saw, with links), "
        "3) 3 kaam jo is hafte karne hain. Prefer honest steps such as getting listed on a source "
        "page or adding missing facts. Never suggest fake reviews, paid links or invented customers. "
        "Say so when you could not check something. Return only the report."
    )
    (DATA / "weekly-report.md").write_text(f"# {entry['date']}\n\n{report}\n", encoding="utf-8")
    print(f"Mentioned in {entry['mentioned']} of {entry['asked']} answers")


if __name__ == "__main__":
    asyncio.run(main())
