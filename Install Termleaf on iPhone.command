#!/usr/bin/python3
"""Install the private development build on the single phone in its signed profile."""
import hashlib
import json
from pathlib import Path
import plistlib
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parent
archive = root / "builds" / "Termleaf-iPhone-Development.zip"
bundle_id = "study.termleaf.notebook"
def command(*args):
    subprocess.run([str(a) for a in args], check=True)
def install():
    checksums = (root / "builds" / "SHA256SUMS.txt").read_text().splitlines()
    expected = next(line.split()[0] for line in checksums if line.split()[-1] == "builds/" + archive.name)
    if hashlib.sha256(archive.read_bytes()).hexdigest() != expected:
        raise ValueError("The archive checksum differs from the delivered build.")
    with tempfile.TemporaryDirectory(prefix="Termleaf-phone-") as folder:
        tmp = Path(folder)
        app = tmp / "Termleaf.app"
        command("/usr/bin/ditto", "-x", "-k", archive, tmp)
        command("/usr/bin/codesign", "--verify", "--deep", "--strict", app)
        info = plistlib.loads((app / "Info.plist").read_bytes())
        if info["CFBundleIdentifier"] != bundle_id:
            raise ValueError("The signed application has an unexpected bundle identifier.")
        profile = tmp / "profile.plist"
        command("/usr/bin/security", "cms", "-D", "-i", app / "embedded.mobileprovision", "-o", profile)
        eligible = plistlib.loads(profile.read_bytes()).get("ProvisionedDevices", [])
        if len(eligible) != 1:
            raise ValueError("This installer expects a build signed for exactly one test phone.")
        phone = eligible[0]
        ctl = ["/usr/bin/xcrun", "devicectl", "device"]
        listing = tmp / "installed.json"
        def query():
            command(*ctl, "info", "apps", "--device", phone, "--bundle-id", bundle_id, "--timeout", "10", "--json-output", listing)
            return json.loads(listing.read_text())["result"]["apps"]
        try:
            query()
        except subprocess.CalledProcessError:
            print("Connect the registered iPhone by USB, unlock it, and accept Trust if the phone asks. Then double-click this installer again.",file=sys.stderr)
            return 1
        if "--check" in sys.argv:
            print("The signed build and phone connection are ready.")
            return 0
        command(*ctl, "install", "app", "--device", phone, "--timeout", "90", app)
        verified = any(a.get("bundleIdentifier") == bundle_id and a.get("version") == info["CFBundleShortVersionString"] and a.get("bundleVersion") == info["CFBundleVersion"] for a in query())
        if not verified:
            raise ValueError("The phone did not report the expected installed version.")
        print("Installed Termleaf " + info["CFBundleShortVersionString"] + " (" + info["CFBundleVersion"] + "). Open Termleaf and choose your account or device profile.")
        return 0
try:
    sys.exit(install())
except (OSError, ValueError, KeyError, StopIteration, subprocess.CalledProcessError) as error:
    print("Could not complete the iPhone setup. " + str(error), file=sys.stderr)
    sys.exit(1)
