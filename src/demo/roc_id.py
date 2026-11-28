"""Sample functions: ROC (Minguo) year conversion and Taiwan national ID checksum."""

_LETTER_CODES = {
    "A": 10, "B": 11, "C": 12, "D": 13, "E": 14, "F": 15, "G": 16, "H": 17,
    "I": 34, "J": 18, "K": 19, "L": 20, "M": 21, "N": 22, "O": 35, "P": 23,
    "Q": 24, "R": 25, "S": 26, "T": 27, "U": 28, "V": 29, "W": 32, "X": 30,
    "Y": 31, "Z": 33,
}  # fmt: skip

_WEIGHTS = (1, 9, 8, 7, 6, 5, 4, 3, 2, 1, 1)


def to_roc_year(western_year: int) -> int:
    """Convert a Western (Gregorian) year to an ROC year, e.g. 2026 -> 115."""
    if western_year < 1912:
        raise ValueError("ROC calendar starts in 1912")
    return western_year - 1911


def is_valid_roc_id(id_number: str) -> bool:
    """Validate the checksum of a Taiwan national ID number (e.g. A123456789)."""
    if not isinstance(id_number, str) or len(id_number) != 10:
        return False
    id_number = id_number.upper()
    letter, digits = id_number[0], id_number[1:]
    if letter not in _LETTER_CODES or not digits.isdigit() or digits[0] not in "12":
        return False
    code = _LETTER_CODES[letter]
    numbers = [code // 10, code % 10, *map(int, digits)]
    total = sum(n * w for n, w in zip(numbers, _WEIGHTS, strict=True))
    return total % 10 == 0
