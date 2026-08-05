#!/usr/bin/env python3
"""
Extract existing entries from current TS files and save state.
"""
import json
import re
import os
import pickle
from collections import defaultdict

ROOT = "/home/z/my-project"
MASTER = json.load(open("/tmp/master_spec.json"))
PROGRAMS = {p["name"]: p for p in MASTER}
PROGRAM_NAMES = [p["name"] for p in MASTER]

RENAMES = {
    "BS Electronics Engineering": "BS Electronics and Communications Engineering",
    "BS Marketing Management": "BS Business Administration Major in Marketing Management",
    "BS Finance": "BS Business Administration Major in Financial Management",
    "BS Hospitality Management": "BS Hotel and Restaurant Management",
    "Bachelor of Elementary Education": "Bachelor in Elementary Education",
    "Bachelor of Secondary Education": "Bachelor in Secondary Education",
}

REMOVED = {
    "Bachelor of Laws (pre-law)",
    "BS Entertainment and Multimedia Computing",
    "BS Industrial Technology",
    "BS Electronics Technology",
}


def extract_entries(text, start_marker):
    """Extract dict-literal top-level entries keyed by their string key."""
    idx = text.index(start_marker)
    brace_start = text.index("{", idx)
    depth = 0
    i = brace_start
    in_string = False
    string_char = None
    escape = False
    while i < len(text):
        ch = text[i]
        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == string_char:
                in_string = False
        else:
            if ch == '"' or ch == "'":
                in_string = True
                string_char = ch
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    break
        i += 1
    body = text[brace_start + 1 : i]

    entries = {}
    depth = 0
    cur_start = None
    in_string = False
    string_char = None
    escape = False
    cur_key = None
    i = 0
    n = len(body)
    while i < n:
        ch = body[i]
        if in_string:
            if escape:
                escape = False
            elif ch == "\\":
                escape = True
            elif ch == string_char:
                in_string = False
            i += 1
            continue
        if ch == '"' or ch == "'":
            in_string = True
            string_char = ch
            if depth == 0 and cur_key is None:
                j = i + 1
                while j < n and body[j] != ch:
                    if body[j] == "\\":
                        j += 2
                    else:
                        j += 1
                cur_key = body[i + 1 : j]
            i += 1
            continue
        if ch == "{":
            if depth == 0:
                cur_start = i
            depth += 1
            i += 1
            continue
        if ch == "}":
            depth -= 1
            if depth == 0:
                entry_text = body[cur_start : i + 1]
                if cur_key:
                    entries[cur_key] = entry_text
                cur_key = None
                cur_start = None
            i += 1
            continue
        i += 1
    return entries


def read(p):
    with open(p, "r") as f:
        return f.read()


td_text = read(f"{ROOT}/src/lib/ml/training-data.ts")
cd_text = read(f"{ROOT}/src/lib/ml/ched-data.ts")
sp_text = read(f"{ROOT}/src/lib/ml/student-profile.ts")
ca_text = read(f"{ROOT}/src/lib/ml/ched-algorithm.ts")

existing_info = extract_entries(td_text, "export const PROGRAM_INFO")
existing_ched = extract_entries(cd_text, "export const CHED_PROGRAM_INFO")
existing_profiles = extract_entries(sp_text, "export const PROGRAM_PROFILES")
existing_coherence = extract_entries(ca_text, "const COHERENCE_HINTS")


def rename_key(entry_text, old_key, new_key):
    return entry_text.replace(f'"{old_key}":', f'"{new_key}":', 1)


final_info = {}
for k, v in existing_info.items():
    if k in REMOVED:
        continue
    if k in RENAMES:
        final_info[RENAMES[k]] = rename_key(v, k, RENAMES[k])
    else:
        final_info[k] = v

final_ched = {}
for k, v in existing_ched.items():
    if k in REMOVED:
        continue
    if k in RENAMES:
        final_ched[RENAMES[k]] = rename_key(v, k, RENAMES[k])
    else:
        final_ched[k] = v

final_profiles = {}
for k, v in existing_profiles.items():
    if k in REMOVED:
        continue
    if k in RENAMES:
        final_profiles[RENAMES[k]] = rename_key(v, k, RENAMES[k])
    else:
        final_profiles[k] = v

print(f"Existing INFO entries preserved: {len(final_info)}")
print(f"Existing CHED entries preserved: {len(final_ched)}")
print(f"Existing PROFILE entries preserved: {len(final_profiles)}")
print(f"Existing COHERENCE entries: {len(existing_coherence)}")

new_programs = [p for p in PROGRAM_NAMES if p not in final_info]
print(f"New programs needing entries: {len(new_programs)}")

with open("/tmp/build_state.pkl", "wb") as f:
    pickle.dump({
        "final_info": final_info,
        "final_ched": final_ched,
        "final_profiles": final_profiles,
        "existing_coherence": existing_coherence,
        "new_programs": new_programs,
        "programs": PROGRAMS,
        "program_names": PROGRAM_NAMES,
        "renames": RENAMES,
        "removed": REMOVED,
    }, f)
print("Saved state to /tmp/build_state.pkl")
print("Missing from final_info:", [p for p in PROGRAM_NAMES if p not in final_info])
