# حاسبة الدرجات — GradeCalc

A small Windows app for weighted grades: type the categories, the weights and the scores, and it shows
the current grade and exactly what you need on the work that is left.

**إنشاء أحمد سيد**

![GradeCalc](screenshots/screenshot-main.png)

## What it does

- **Weighted total** — each category has a weight, a score and the maximum. Only the categories you have
  scored count, so the grade is right in the middle of the term as well as at the end.
- **Live grade** — the percentage and the Arabic band (ممتاز، جيد جداً، جيد، مقبول، ضعيف، راسب) update as you type.
- **What you need** — set a target and it tells you the percentage you need on what is left, or that the
  target is already secured, or that it is out of reach.
- **Weights that do not add to 100** still work: the app follows the weights you actually entered.
- Arabic and English, right to left layout, and your numbers are remembered between launches.
- **No installation, no internet, no account.** One file, and everything stays on your own computer.

## Run it

1. Download `GradeCalc.exe` from the [latest release](https://github.com/FBI0NINJA/GradeCalc/releases/latest).
2. Double click it. The app opens in your default browser at a local address and runs until you close it.
3. Windows may show a SmartScreen warning because the file is not signed. Choose "More info" then "Run anyway".

The app has no console window and makes no network requests. Nothing is written anywhere except the
browser storage of the local page.

## Build

Go 1.22 or newer:

```
go build -trimpath -ldflags "-s -w -H=windowsgui" -o GradeCalc.exe .
```

The interface lives in `web/` and is embedded in the binary, so the EXE needs nothing beside it.
The release EXE is built by GitHub Actions on a Linux runner for Windows.

## Tests

The grade arithmetic is checked in `tests/test.html`, which runs in any browser:

```
google-chrome --headless=new --dump-dom tests/test.html
```

The Go side has tests for the embedded files and for serving the page: `go test ./...`.

## What was tested

- 27 grade checks pass in Chrome: category percentages, weighted totals, ungraded categories, weights that
  do not add to 100, the "what you need" calculation, bands and rounding.
- `go vet` and `go test ./...` pass.
- The interface was rendered in Chrome at phone width and at desktop width, and the screenshots come from
  that run. The local server was started on Linux and served the page and the script.
- **The EXE was not run on a real Windows machine.** The Windows binary was built and checked as a 64 bit
  Windows executable, but nobody has double clicked it on Windows yet.

## Licence

MIT, see [LICENSE](LICENSE).

---

## بالعربية

**حاسبة الدرجات** تطبيق ويندوز صغير لحساب الدرجة الموزونة: أدخل الفئات وأوزانها ودرجاتها، فيحسب لك
الدرجة الحالية بالنسبة المئوية، ويخبرك بالنسبة التي تحتاجها في المتبقي للوصول إلى هدفك. يعمل بدون
إنترنت وبدون تثبيت، ولا يجمع أي بيانات.

**إنشاء أحمد سيد**
