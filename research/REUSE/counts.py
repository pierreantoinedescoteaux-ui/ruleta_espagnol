"""Small binding to ICU 76 in Debian 13. Use public NumberFormat APIs only."""
from ctypes import (CDLL, POINTER, byref, c_char_p, c_int32, c_int64, c_void_p,
                    c_uint16, create_string_buffer, cast)
from functools import lru_cache

icu = CDLL("libicui18n.so.76")
string = POINTER(c_uint16)
error = POINTER(c_int32)
SPELL_OUT, DEFAULT_RULESET = 5, 6


def api(name, result, *args):
    fn = getattr(icu, "unum_" + name + "_76")
    fn.restype, fn.argtypes = result, args
    return fn


open_formatter = api("open", c_void_p, c_int32, string, c_int32, c_char_p, c_void_p, error)
set_text = api("setTextAttribute", None, c_void_p, c_int32, string, c_int32, error)
spell = api("formatInt64", c_int32, c_void_p, c_int64, string, c_int32, c_void_p, error)
close = api("close", None, c_void_p)


def check(status):
    if status.value > 0:  # ICU uses negative values for warnings
        raise RuntimeError(f"ICU error {status.value}")


@lru_cache(maxsize=4096)
def cardinal(n, locale, gender=None):
    status = c_int32()
    fmt = open_formatter(SPELL_OUT, None, 0, locale.encode(), None, byref(status))
    check(status)
    try:
        if gender:
            rule = "%spellout-cardinal-" + gender
            buf = create_string_buffer(rule.encode("utf-16-le"))
            set_text(fmt, DEFAULT_RULESET, cast(buf, string), len(rule), byref(status))
            check(status)
        out = (c_uint16 * 128)()
        length = spell(fmt, n, out, len(out), None, byref(status))
        check(status)
        return bytes(out)[:length * 2].decode("utf-16-le")
    finally:
        close(fmt)


# Each record needs two reviewed genders and both noun forms. No inference from endings.
units = {
    "km": (("masculine", "kilómetro", "kilómetros"), ("masculine", "kilomètre", "kilomètres")),
    "min": (("masculine", "minuto", "minutos"), ("feminine", "minute", "minutes")),
    "arepa": (("feminine", "arepa", "arepas"), ("feminine", "arepa", "arepas")),
}


def realize(unit, n, *, gendered=True):
    if unit not in units or type(n) is not int or not 1 <= n <= 999:
        return None
    return [cardinal(n, lang, gender if gendered else None) + " " + (one if n == 1 else many)
            for lang, (gender, one, many) in zip(("es_CO", "fr_FR"), units[unit])]


def draft(unit, number):
    """Produce an editor candidate only. Keep provenance and credit status explicit."""
    pair = realize(unit, number)
    if pair is None:
        return None
    es, fr = (s.replace("\u00ad", "") for s in pair)
    return dict(unit=unit, number=number, es=es, fr=fr, source="ICU 76 es_CO + fr_FR",
                status="needs_review", senseId=None, credit=None)


if __name__ == "__main__":
    import argparse
    import json
    parser = argparse.ArgumentParser(description="Export bilingual count candidates as JSONL")
    parser.add_argument("unit", choices=units)
    parser.add_argument("numbers", nargs="+", type=int)
    args = parser.parse_args()
    for n in args.numbers:
        print(json.dumps(draft(args.unit, n), ensure_ascii=False))
