"""Every idea carries the same citation in every language, and it fits the book's reference.

Run: python3 tests/citations.py
"""
import glob, json, os, re, sys

DATA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
COLLECTED = ("hbr-", "happiness", "handbook-", "oxford-hrm")  # many authors in one volume


def load(language):
    books = {}
    for path in glob.glob(os.path.join(DATA, f"{language}-*.json")):
        with open(path, encoding="utf8") as file:
            books.update(json.load(file))
    return books


def plain(text):
    return re.sub(r"\((?:ed|B)\.?\)", "", re.sub("<.*?>", "", text)).replace("&amp;", "&")


def bracket(text):
    found = re.findall(r"\(([^()]*\d{4}[^()]*)\)", plain(text))
    return found[-1] if found else ""


def english(citation):
    for a, b in ((r"^dalam ", "in "), (r"([,;]) dalam ", r"\1 in "), (r" SM/", " BCE/"), (r"dkk\.", "et al."), (r" dan ", " & "), (r"hlm\.", "p."),
                 (r"Komisi Komite Sentral PKUS", "Commission of the Central Committee of the CPSU")):
        citation = re.sub(a, b, citation)
    return citation


def main():
    errors = []
    en, indonesian, original = load("en"), load("id"), load("asli")
    with open(os.path.join(DATA, "ref.json"), encoding="utf8") as file:
        references = json.load(file)
    for book, page in en.items():
        for number, (e, i) in enumerate(zip(page["g"], indonesian[book]["g"]), 1):
            there = f"{book} #{number}"
            want, have = english(bracket(i[1])), bracket(e[1])
            if re.match(r"\d", want):  # "Dewar, Keller, dan Malhotra (2022) ..." keeps the names in the sentence
                names = [n for n in re.split(r",? dan |, | dkk\.", plain(i[1]).split(" (")[0]) if n]
                if not have.startswith(names[0]) or not have.endswith(want):
                    errors.append(f"{there}: ({have}) for {names} {want}")
            elif have != want:
                errors.append(f"{there}: ({have}) in English, ({want}) in Indonesian")
            if book in original and bracket(original[book]["g"][number - 1][1]) != have:
                errors.append(f"{there}: the original-language page cites ({bracket(original[book]['g'][number - 1][1])})")
            if not book.startswith(COLLECTED):
                surname = re.split(r",| & | et al\.", have)[0].split()[-1]
                year = re.findall(r"(?:^|[ /])(\d{4}[a-z]?)", have)[-1]
                reference = plain(references[book])
                if surname not in reference.replace("C.P.S.U.", "CPSU") or year not in reference:
                    errors.append(f"{there}: ({have}) does not fit the reference {reference[:90]}")
    print("every citation fits" if not errors else "\n".join(errors[:40]))
    return len(errors) > 0


if __name__ == "__main__":
    sys.exit(main())
