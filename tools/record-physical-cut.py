"""Mac engineering test. Run with --cut-wifi after opening the dedicated, armed QA window."""
from datetime import datetime, timezone
import json
from pathlib import Path
import subprocess
import sys
import time, tempfile

if sys.argv[1:] != ["--cut-wifi"]:
    sys.exit("This test temporarily turns off Mac Wi-Fi. Pass --cut-wifi to run.")
evidence = Path("evidence")
report = evidence / "mac-network-cut-recorded.json"
wifi = ["/usr/sbin/networksetup", "-setairportpower", "en0"]
power = lambda: subprocess.check_output(["/usr/sbin/networksetup", "-getairportpower", "en0"], text=True).strip().split()[-1]
stamp = lambda: datetime.now(timezone.utc).isoformat()
assert power() == "On"
armed = json.loads(report.read_text())["events"]
assert len(armed) == 1 and armed[0]["name"].startswith("Armed.")
assert (datetime.now(timezone.utc)-datetime.fromisoformat(armed[0]["at"].replace("Z","+00:00"))).total_seconds() < 240
# Restore the original radio independently even if the test process is interrupted.
watchdog = subprocess.Popen(["/bin/sh","-c","sleep 115; /usr/sbin/networksetup -setairportpower en0 on"],start_new_session=True)
record = {"before":"On","started":stamp()}
try:
    time.sleep(1.5)
    subprocess.run(wifi+["off"],check=True)
    record["during"]=power()
    record["disconnectedProbeExit"]=subprocess.run(["/usr/bin/curl","--silent","--max-time","2","https://www.gstatic.com/generate_204"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode
    assert record["disconnectedProbeExit"] != 0 and record["during"]=="Off"
    deadline=time.monotonic()+96
    while time.monotonic()<deadline:
        event=json.loads(report.read_text())["events"][-1]["name"]
        if "Passed" in event or "stopped" in event: break
        time.sleep(.35)
finally:
    subprocess.run(wifi+["on"],check=True)
    record["restored"]=power()
    record["finished"]=stamp()
    (evidence/"mac-radio-recorded.json").write_text(json.dumps(record,indent=2))
    if record["restored"]=="On": watchdog.terminate()
assert "Passed" in json.loads(report.read_text())["events"][-1]["name"]
print("Physical proof recorded. Mac Wi-Fi restored.")
