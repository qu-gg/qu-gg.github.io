#!/usr/bin/env python3
"""Add a category/section/article outline to a saved compendium PDF."""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
from pathlib import Path

import fitz


ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "break-blog-compilation" / "compendium-data.json"
SOURCE_DIR = ROOT / "break-blog-compilation" / "source-posts"


def clean_title(title: str, preserve_trailing_parentheticals: bool = False) -> str:
    if not preserve_trailing_parentheticals:
        title = re.sub(r"(?:\s*\([^()]*\))+\s*$", "", title)
    for prefix in (
        r"^Option Menu:\s*",
        r"^Setting/Freebie:\s*",
        r"^Setting:\s*",
        r"^Freebie Mini-Entry:\s*",
        r"^Freebie:\s*",
        r"^Ennies Update and Freebie:\s*",
    ):
        title = re.sub(prefix, "", title, flags=re.IGNORECASE)
    return re.sub(r"\s+", " ", title).strip()


def search_key(value: str) -> str:
    normalized = unicodedata.normalize("NFKC", value).lower()
    return re.sub(r"[^a-z0-9]+", "", normalized)


def load_manifest() -> dict:
    return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))


def source_title(entry: dict, section_title: str = "") -> str:
    source = json.loads(
        (SOURCE_DIR / f"{entry['id']}.json").read_text(encoding="utf-8")
    )
    return clean_title(
        source.get("title", entry["tocTitle"]),
        preserve_trailing_parentheticals=section_title.casefold() == "species",
    )


def find_page(document: fitz.Document, candidates: list[str], start_page: int) -> int | None:
    keys = []
    for candidate in candidates:
        if not candidate:
            continue
        compact = search_key(candidate)
        tokens = [search_key(token) for token in re.findall(r"[A-Za-z0-9]+", candidate)]
        tokens = [token for token in tokens if len(token) >= 3]
        if compact or tokens:
            keys.append((compact, tokens))

    for page_number in range(start_page, len(document)):
        text_key = search_key(document[page_number].get_text("text", sort=True))
        if any(
            compact in text_key
            or (len(tokens) >= 2 and all(token in text_key for token in tokens))
            for compact, tokens in keys
        ):
            return page_number
    return None


def find_first_article_page(document: fitz.Document) -> int:
    for page_number, page in enumerate(document):
        text = page.get_text("text", sort=True)
        if "Original post" in text and "Labels:" in text:
            return page_number
    return 0


def build_outline(document: fitz.Document, manifest: dict) -> tuple[list[list], list[str]]:
    outline: list[list] = []
    warnings: list[str] = []
    contents_page = find_page(document, ["Contents"], 0)
    if contents_page is None:
        contents_page = 2 if len(document) > 2 else 0
        warnings.append("Could not locate printed Contents page")

    outline.append([1, "Cover", 1])
    outline.append([1, "Contents", contents_page + 1])
    cursor = find_first_article_page(document)

    for category in manifest["categories"]:
        sections = category.get("sections") or [
            {"title": category.get("section", ""), "entries": category["entries"]}
        ]
        category_entries = [
            (section["title"], entry)
            for section in sections
            for entry in section["entries"]
        ]
        category_page = find_page(
            document,
            [source_title(category_entries[0][1], category_entries[0][0])]
            if category_entries else [category["title"]],
            cursor,
        )
        if category_page is None:
            category_page = cursor
            warnings.append(f"Could not locate category start: {category['title']}")
        outline.append([1, category["title"], category_page + 1])

        for section in sections:
            entries = section["entries"]
            section_page = find_page(
                document,
                [source_title(entries[0], section["title"])]
                if entries else [section["title"]],
                cursor,
            )
            if section_page is None:
                section_page = category_page
                warnings.append(f"Could not locate section start: {section['title']}")
            outline.append([2, section["title"], section_page + 1])

            for entry in entries:
                preserve_trailing_parentheticals = section["title"].casefold() == "species"
                source = source_title(entry, section["title"])
                fallback = clean_title(
                    entry["tocTitle"],
                    preserve_trailing_parentheticals=preserve_trailing_parentheticals,
                )
                page = find_page(document, [source, fallback], cursor)
                if page is None:
                    page = cursor
                    warnings.append(f"Could not locate article: {source}")
                outline.append([3, source, page + 1])
                cursor = max(cursor, page + 1)

    outline.append([1, "Back Cover", len(document)])
    return outline, warnings


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input_pdf", type=Path, help="PDF produced by the browser print dialog")
    parser.add_argument(
        "output_pdf",
        type=Path,
        nargs="?",
        help="Output PDF with bookmarks (defaults to <input>-bookmarked.pdf)",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    input_pdf = args.input_pdf.resolve()
    output_pdf = (args.output_pdf or input_pdf.with_name(f"{input_pdf.stem}-bookmarked.pdf")).resolve()
    if input_pdf == output_pdf:
        raise SystemExit("Output PDF must be different from the input PDF.")
    if not input_pdf.exists():
        raise SystemExit(f"Input PDF not found: {input_pdf}")

    document = fitz.open(input_pdf)
    outline, warnings = build_outline(document, load_manifest())
    document.set_toc(outline)
    document.save(output_pdf, garbage=4, deflate=True)
    document.close()

    print(f"Wrote {output_pdf}")
    print(f"Added {sum(1 for item in outline if item[0] == 3)} article bookmarks across {len(outline)} outline entries.")
    for warning in warnings:
        print(f"Warning: {warning}")


if __name__ == "__main__":
    main()
