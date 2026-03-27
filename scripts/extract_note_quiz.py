from __future__ import annotations

import json
import re
import sys
from html import unescape
from pathlib import Path


SET_METADATA = {
    "id": "g-kentei-basics-1",
    "title": "G検定 基礎演習問題 1",
    "description": "AIの定義から社会実装までを横断する100問の基礎セットです。テンポよく全範囲を確認したいときの入口として使えます。",
    "sourceUrl": "https://note.com/vast_cosmos500/n/n46800613a1b4",
    "sourceTitle": "〖G検定対策〗〖基礎〗演習問題１（100問）",
    "sourcePublishedAt": "2025-05-04",
    "questionCount": 100,
    "estimatedMinutes": 50,
}

CHOICE_SYMBOLS = "①②③④"


def clean_html(fragment: str) -> str:
    text = fragment.replace("<br>", "\n").replace("<br/>", "\n").replace("<br />", "\n")
    text = re.sub(r"<[^>]+>", "", text)
    text = unescape(text)
    text = text.replace("\u3000", " ")
    text = text.replace("\xa0", " ")
    return "\n".join(line.strip() for line in text.splitlines() if line.strip())


def parse_question_block(block: str, set_id: str) -> dict:
    cleaned = clean_html(block)
    lines = cleaned.splitlines()
    prompt_lines: list[str] = []
    choices: list[str] = []
    order = 0

    for index, line in enumerate(lines):
        if index == 0:
            match = re.match(r"Q(\d+)\.\s*(.*)", line)
            if not match:
                raise ValueError(f"Could not parse question header: {line}")
            order = int(match.group(1))
            prompt_lines.append(match.group(2).strip())
            continue

        if line and line[0] in CHOICE_SYMBOLS:
            choices.append(line[1:].strip())
        else:
            prompt_lines.append(line)

    if len(choices) != 4:
        raise ValueError(f"Question {order} does not have four choices")

    return {
        "id": f"{set_id}-q{order}",
        "setId": set_id,
        "order": order,
        "prompt": " ".join(prompt_lines),
        "choices": choices,
    }


def parse_answer_block(block: str) -> dict[int, dict]:
    cleaned = clean_html(block)
    answer_pattern = re.compile(
        r"A(?P<order>\d+)【正解】(?P<correct>[①②③④])\n"
        r"【難易度】(?P<difficulty>[^\n]+)\n"
        r"【出題】(?P<category>[^\n]+)\n"
        r"【解説】(?P<explanation>.*?)(?=\nA\d+【正解】|\Z)",
        re.S,
    )

    answers: dict[int, dict] = {}
    for match in answer_pattern.finditer(cleaned):
        order = int(match.group("order"))
        correct_symbol = match.group("correct")
        answers[order] = {
            "correctChoiceIndex": CHOICE_SYMBOLS.index(correct_symbol),
            "difficulty": match.group("difficulty").strip(),
            "category": match.group("category").strip(),
            "explanation": match.group("explanation").strip(),
        }

    return answers


def extract_quiz_set(source_text: str) -> dict:
    section_pattern = re.compile(
        r"<h3[^>]*>① 問題群（Q(\d+)〜Q(\d+)）</h3>(.*?)"
        r"<h3[^>]*>② 解答・解説群（A\1〜A\2）</h3>"
        r"<figure[^>]*><blockquote><p[^>]*>(.*?)</p></blockquote>",
        re.S,
    )
    question_pattern = re.compile(r"<p[^>]*>(Q\d+\..*?)</p>", re.S)

    questions: list[dict] = []
    answers_by_order: dict[int, dict] = {}

    for match in section_pattern.finditer(source_text):
        question_html = match.group(3)
        answer_html = match.group(4)

        for question_match in question_pattern.finditer(question_html):
            questions.append(parse_question_block(question_match.group(1), SET_METADATA["id"]))

        answers_by_order.update(parse_answer_block(answer_html))

    if len(questions) != SET_METADATA["questionCount"]:
        raise ValueError(f"Expected {SET_METADATA['questionCount']} questions, got {len(questions)}")

    merged_questions = []
    for question in sorted(questions, key=lambda item: item["order"]):
        answer = answers_by_order.get(question["order"])
        if not answer:
            raise ValueError(f"Missing answer for question {question['order']}")

        merged_questions.append(
            {
                **question,
                "correctChoiceIndex": answer["correctChoiceIndex"],
                "difficulty": answer["difficulty"],
                "category": answer["category"],
                "explanation": answer["explanation"],
            }
        )

    return {
        **SET_METADATA,
        "questions": merged_questions,
    }


def main() -> int:
    source_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("source-note.html")
    output_path = (
        Path(sys.argv[2])
        if len(sys.argv) > 2
        else Path("src/data/g-kentei-basics-1.json")
    )

    source_text = source_path.read_text(encoding="utf-8")
    quiz_set = extract_quiz_set(source_text)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(quiz_set, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
