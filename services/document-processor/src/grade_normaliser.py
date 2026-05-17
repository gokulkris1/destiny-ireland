"""
Grade normalisation for Indian academic grading systems.
Converts any Indian grade to percentage and GPA 4.0 scale.
"""
from dataclasses import dataclass
from typing import Optional


@dataclass
class NormalisedGrade:
    gpa_4: float       # 0.0–4.0 scale
    percentage: float  # 0–100
    grade_system: str
    raw_input: float


def normalise_grade(raw: float, system: str) -> NormalisedGrade:
    """
    Convert any Indian grade to normalised GPA (4.0) and percentage.
    
    Systems: 'percentage', 'cgpa_10', 'cgpa_7', 'cgpa_4'
    """
    if system == 'percentage':
        pct = max(0.0, min(100.0, raw))
        gpa = _percentage_to_gpa4(pct)
    elif system == 'cgpa_10':
        clipped = max(0.0, min(10.0, raw))
        pct = clipped * 9.5  # standard Indian conversion
        gpa = _percentage_to_gpa4(pct)
    elif system == 'cgpa_7':
        clipped = max(0.0, min(7.0, raw))
        pct = (clipped / 7.0) * 100
        gpa = _percentage_to_gpa4(pct)
    elif system == 'cgpa_4':
        gpa = max(0.0, min(4.0, raw))
        pct = _gpa4_to_percentage(gpa)
    else:
        gpa = 0.0
        pct = 0.0

    return NormalisedGrade(
        gpa_4=round(gpa, 2),
        percentage=round(pct, 1),
        grade_system=system,
        raw_input=raw,
    )


def detect_grade_system(input_str: str) -> str:
    """Detect grade system from raw input string"""
    clean = input_str.strip().lower()
    if '%' in clean:
        return 'percentage'
    try:
        num = float(clean.replace(',', '.'))
    except ValueError:
        return 'percentage'  # default
    
    if num > 10:
        return 'percentage'
    if num <= 4 and '.' in clean:
        return 'cgpa_4'
    if 4 < num <= 7:
        return 'cgpa_7'
    return 'cgpa_10'  # most common


def _percentage_to_gpa4(pct: float) -> float:
    """WES/ECTS approximation for Indian degrees"""
    if pct >= 90: return 4.0
    if pct >= 85: return 3.7
    if pct >= 80: return 3.3
    if pct >= 75: return 3.0
    if pct >= 70: return 2.7
    if pct >= 65: return 2.3
    if pct >= 60: return 2.0
    if pct >= 55: return 1.7
    if pct >= 50: return 1.3
    if pct >= 45: return 1.0
    return 0.0


def _gpa4_to_percentage(gpa: float) -> float:
    if gpa >= 4.0: return 95.0
    if gpa >= 3.7: return 88.0
    if gpa >= 3.3: return 83.0
    if gpa >= 3.0: return 78.0
    if gpa >= 2.7: return 73.0
    if gpa >= 2.3: return 68.0
    if gpa >= 2.0: return 63.0
    if gpa >= 1.7: return 58.0
    if gpa >= 1.3: return 53.0
    if gpa >= 1.0: return 48.0
    return 40.0
