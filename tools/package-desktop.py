"""Package the prebuilt study desk for local Chrome use on macOS, Windows or Linux."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "builds" / "Termleaf-Desktop.zip"
GUIDE = """Termleaf for desktop Chrome

Extract this entire ZIP first. The application runs on your own computer.
Install Python 3 if the Python command below is unavailable.

macOS: Open a terminal in the extracted folder and run python3 tools/serve-local.py
Windows: Open a terminal in the extracted folder and run py -3 tools/serve-local.py
Linux: Open a terminal in the extracted folder and run python3 tools/serve-local.py

Leave that terminal open. In Google Chrome visit http://localhost:4176/open-study-desk.html
On a configured Mac you can also double-click Open Termleaf in Chrome.command.
Stop the local server with Ctrl+C after testing.

Choose Continue with email. If the form says Create account, choose
Already have an account? Sign in. Use the private credentials supplied to judges.
Paste the private judge setup URL in the profile and enable Use online AI when needed to try cloud Gemini.
The local server serves files only. Chrome signs in with Firebase. The judge account and Firebase App Check authorize
cloud Gemini through Termleaf’s relay. Keep this server running even when you switch off Wi-Fi.
Try The last tram to the museum or Did a bridge change the market? from the Library.
For offline generation, check the avatar menu > Offline AI setup before disconnecting.
Use the same Chrome profile and localhost address when you return.
"""
def main():
    BUILD.parent.mkdir(exist_ok=True)
    with ZipFile(BUILD, "w", compression=ZIP_DEFLATED) as archive:
        for file in sorted((ROOT / "dist").rglob("*")):
            if file.is_file() and not any(part.startswith(".") for part in file.relative_to(ROOT).parts):
                archive.write(file, file.relative_to(ROOT))
        for name in ("tools/serve-local.py", "Open Termleaf in Chrome.command", "LICENSE", "THIRD_PARTY_NOTICES.txt"):
            archive.write(ROOT / name, name)
        archive.writestr("START-HERE.txt", GUIDE)
    print(f"Packaged {BUILD.name}")
if __name__ == "__main__":
    main()
