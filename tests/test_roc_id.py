import pytest

from demo import is_valid_roc_id, to_roc_year


@pytest.mark.parametrize(("year", "expected"), [(1912, 1), (2026, 115), (2000, 89)])
def test_to_roc_year(year, expected):
    assert to_roc_year(year) == expected


def test_to_roc_year_rejects_before_1912():
    with pytest.raises(ValueError):
        to_roc_year(1911)


@pytest.mark.parametrize("value", ["A123456789", "a123456789", "F131104093"])
def test_valid_ids(value):
    assert is_valid_roc_id(value)


@pytest.mark.parametrize(
    "value",
    ["A123456788", "A323456789", "1123456789", "A12345678", "", None, "AB23456789"],
)
def test_invalid_ids(value):
    assert not is_valid_roc_id(value)
