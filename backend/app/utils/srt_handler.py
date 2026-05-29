import pysrt
import csv
import io
import re
from typing import List
from app.models.job import SubtitleItem


def parse_srt(filepath: str) -> List[SubtitleItem]:
    subs = pysrt.open(filepath, encoding="utf-8")
    items = []
    for sub in subs:
        items.append(SubtitleItem(
            id=sub.index,
            start=_format_time(sub.start),
            end=_format_time(sub.end),
            text=sub.text.replace("\n", " "),
        ))
    return items


def _format_time(t) -> str:
    return f"{t.hours:02d}:{t.minutes:02d}:{t.seconds:02d},{t.milliseconds:03d}"


def export_srt(items: List[SubtitleItem], filepath: str) -> str:
    lines = []
    for item in items:
        translation = item.translation if item.translation else item.text
        lines.append(str(item.id))
        lines.append(f"{item.start} --> {item.end}")
        lines.append(translation)
        lines.append("")
    content = "\n".join(lines)
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(content)
    return filepath


def export_csv(items: List[SubtitleItem], filepath: str) -> str:
    with open(filepath, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.writer(f)
        writer.writerow(["ID", "Start", "End", "Original", "Translation"])
        for item in items:
            writer.writerow([item.id, item.start, item.end, item.text, item.translation or ""])
    return filepath


def extract_json(text: str) -> str:
    start = text.find("[")
    if start == -1:
        start = text.find("{")
        if start == -1:
            raise ValueError("No JSON array or object found in response")
    end = text.rfind("]")
    if end == -1:
        end = text.rfind("}")
        if end == -1:
            raise ValueError("No JSON array or object found in response")
    return text[start:end + 1]
