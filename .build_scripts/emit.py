#!/usr/bin/env python3
"""
Emit the 4 updated TypeScript files for PathOptima.
- src/lib/ml/training-data.ts (COLLEGE_PROGRAMS, generateStudent, PROGRAM_INFO)
- src/lib/ml/ched-data.ts (CHED_TRACK_ALIGNMENT, CHED_PROGRAM_INFO)
- src/lib/ml/ched-algorithm.ts (COHERENCE_HINTS, getRigorTier)
- src/lib/ml/student-profile.ts (PROGRAM_PROFILES)
"""
import json
import os
import pickle
import sys

ROOT = "/home/z/my-project"
sys.path.insert(0, f"{ROOT}/.build_scripts")

from new_data_engineering import ENGINEERING
from new_data_science import DESIGN, MATH, SCIENCE, AGRI
from new_data_health import HEALTH
from new_data_abm import ABM
from new_data_humss import HUMSS, TVL_GAS

NEW_DATA = {**ENGINEERING, **DESIGN, **MATH, **SCIENCE, **AGRI, **HEALTH, **ABM, **HUMSS, **TVL_GAS}

with open("/tmp/build_state.pkl", "rb") as f:
    state = pickle.load(f)

final_info = state["final_info"]          # dict of program_name -> raw TS entry text (existing preserved)
final_ched = state["final_ched"]
final_profiles = state["final_profiles"]
existing_coherence = state["existing_coherence"]  # may be empty due to parser issue
PROGRAMS = state["programs"]              # dict name -> {primary, aligned}
PROGRAM_NAMES = state["program_names"]
RENAMES = state["renames"]
REMOVED = state["removed"]

# Verify all 99 programs accounted for
all_programs = set(PROGRAM_NAMES)
preserved = set(final_info.keys())
new_programs = set(NEW_DATA.keys())
assert preserved.isdisjoint(new_programs), f"Overlap: {preserved & new_programs}"
assert preserved | new_programs == all_programs, f"Missing: {all_programs - preserved - new_programs}"
print(f"All 99 programs accounted for: {len(preserved)} preserved + {len(new_programs)} new = {len(preserved | new_programs)}")

# Apply renames to existing_coherence keys too
coherence_existing = {}
for k, v in existing_coherence.items():
    if k in REMOVED:
        continue
    if k in RENAMES:
        coherence_existing[RENAMES[k]] = v
    else:
        coherence_existing[k] = v

# Hardcoded COHERENCE_HINTS for the 31 existing (kept/renamed) programs.
# These were extracted from the original ched-algorithm.ts before the dataset
# expansion. The simple object-literal parser in extract.py only handled
# Record<string, {...}>, not Record<string, string[]>, so we hardcode them here.
EXISTING_COHERENCE = {
    "BS Computer Science": ["Programming", "Computer", "ICT", "Discrete Math"],
    "BS Information Technology": ["Programming", "Computer", "ICT", "Networking"],
    "BS Information Systems": ["Business", "ICT", "Computer", "Analytics"],
    "BS Computer Engineering": ["Physics", "Mathematics", "ICT", "Electronics"],
    "BS Civil Engineering": ["Physics", "Mathematics", "Calculus"],
    "BS Mechanical Engineering": ["Physics", "Mathematics", "Calculus"],
    "BS Electrical Engineering": ["Physics", "Mathematics", "Calculus"],
    "BS Electronics and Communications Engineering": ["Physics", "Mathematics", "Electronics", "ICT"],
    "BS Architecture": ["Arts", "Drawing", "Mathematics", "Physics"],
    "BS Nursing": ["Biology", "Chemistry", "Science", "Health"],
    "BS Medical Technology": ["Biology", "Chemistry", "Science"],
    "BS Pharmacy": ["Chemistry", "Biology", "Science"],
    "BS Biology": ["Biology", "Chemistry", "Science"],
    "BS Chemistry": ["Chemistry", "Science", "Mathematics"],
    "BS Physics": ["Physics", "Mathematics", "Calculus"],
    "BS Mathematics": ["Mathematics", "Calculus", "Statistics"],
    "BS Accountancy": ["Accountancy", "Business", "Mathematics", "Economics"],
    "BS Business Administration": ["Business", "Management", "Economics"],
    "BS Business Administration Major in Marketing Management": ["Business", "Marketing", "Economics"],
    "BS Business Administration Major in Financial Management": ["Finance", "Business", "Mathematics", "Economics"],
    "BS Economics": ["Economics", "Mathematics", "Statistics"],
    "BS Hotel and Restaurant Management": ["Hospitality", "Tourism", "Culinary", "Business"],
    "BS Tourism Management": ["Tourism", "Hospitality", "Business"],
    "AB Psychology": ["Psychology", "Biology", "Science", "Statistics"],
    "AB Political Science": ["Political", "History", "Social Studies", "Filipino"],
    "AB Communication": ["Journalism", "English", "Communication", "Media"],
    "AB English": ["English", "Literature", "Journalism"],
    "AB History": ["History", "Social Studies", "Filipino"],
    "Bachelor in Elementary Education": ["Education", "English", "Filipino", "Mathematics"],
    "Bachelor in Secondary Education": ["Education", "English", "Filipino", "Mathematics"],
    "BS Social Work": ["Social Studies", "Sociology", "Psychology"],
}

# ---------------------------------------------------------------------------
# Helpers for emitting TS strings
# ---------------------------------------------------------------------------
def ts_str(s):
    """Escape a Python string into a TS string literal."""
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'

def ts_arr(items):
    return "[" + ", ".join(ts_str(x) for x in items) + "]"

def emit_program_info_entry(name, info):
    """Emit one PROGRAM_INFO entry as TS text (starting with the key, ending with })."""
    lines = []
    lines.append(f'  {ts_str(name)}: {{')
    lines.append(f'    description: {ts_str(info["description"])},')
    lines.append(f'    fullDescription: {ts_str(info["fullDescription"])},')
    lines.append(f'    careers: {ts_arr(info["careers"])},')
    # careerPath
    cp_lines = ["    careerPath: ["]
    for role, level, years, desc in info["careerPath"]:
        cp_lines.append(f'      {{ role: {ts_str(role)}, level: {ts_str(level)}, years: {ts_str(years)}, description: {ts_str(desc)} }},')
    cp_lines.append("    ],")
    lines.append("\n".join(cp_lines))
    lines.append(f'    coreSkills: {ts_arr(info["coreSkills"])},')
    lines.append(f'    skillsToDevelop: {ts_arr(info["skillsToDevelop"])},')
    lines.append(f'    duration: {ts_str(info["duration"])},')
    lines.append(f'    curriculum: {ts_arr(info["curriculum"])},')
    lines.append(f'    prerequisites: {ts_arr(info["prerequisites"])},')
    lines.append(f'    industries: {ts_arr(info["industries"])},')
    sr = info["salaryRange"]
    lines.append(f'    salaryRange: {{ entry: {ts_str(sr[0])}, mid: {ts_str(sr[1])}, senior: {ts_str(sr[2])} }},')
    lines.append(f'    outlook: {ts_str(info["outlook"])},')
    lines.append(f'    demandLevel: {ts_str(info["demandLevel"])},')
    lines.append(f'    furtherStudy: {ts_arr(info["furtherStudy"])},')
    lines.append(f'    certifications: {ts_arr(info["certifications"])},')
    glines = ["    guidelines: ["]
    for g in info["guidelines"]:
        glines.append(f'      {ts_str(g)},')
    glines.append("    ],")
    lines.append("\n".join(glines))
    lines.append(f'    bestForTracks: {ts_arr(info["bestForTracks"])},')
    lines.append("  },")
    return "\n".join(lines)

def emit_ched_entry(name, ched):
    """Emit one CHED_PROGRAM_INFO entry as TS text."""
    lines = []
    lines.append(f'  {ts_str(name)}: {{')
    lines.append(f'    cmo: {ts_str(ched["cmo"])},')
    lines.append(f'    cmoTitle: {ts_str(ched["cmoTitle"])},')
    lines.append(f'    pqfLevel: {ched["pqfLevel"]},')
    lines.append(f'    duration: {ts_str(ched["duration"])},')
    lines.append(f'    alignedTracks: {ts_arr(ched["alignedTracks"])},')
    lines.append(f'    relatedSubjects: {ts_arr(ched["relatedSubjects"])},')
    if "professionalLicense" in ched and ched["professionalLicense"]:
        lines.append(f'    professionalLicense: {ts_str(ched["professionalLicense"])},')
    if "coeField" in ched and ched["coeField"]:
        lines.append(f'    coeField: {ts_str(ched["coeField"])},')
    glines = ["    guidelines: ["]
    for g in ched["guidelines"]:
        glines.append(f'      {ts_str(g)},')
    glines.append("    ],")
    lines.append("\n".join(glines))
    lines.append("  },")
    return "\n".join(lines)

def emit_profile_entry(name, p):
    return (
        f'  {ts_str(name)}: {{\n'
        f'    riasecCode: {ts_arr(p["riasecCode"])},\n'
        f'    careerClusters: {ts_arr(p["careerClusters"])},\n'
        f'    keyStrengths: {ts_arr(p["keyStrengths"])},\n'
        f'    workValues: {ts_arr(p["workValues"])},\n'
        f'  }},'
    )

def emit_coherence_entry(name, hints):
    return f'  {ts_str(name)}: {ts_arr(hints)},'

# ---------------------------------------------------------------------------
# 1. training-data.ts
# ---------------------------------------------------------------------------
def emit_training_data():
    with open(f"{ROOT}/src/lib/ml/training-data.ts") as f:
        text = f.read()

    # 1a. Replace COLLEGE_PROGRAMS block
    by_track = {"STEM": [], "ABM": [], "HUMSS": [], "TVL": [], "GAS": []}
    for name in PROGRAM_NAMES:
        by_track[PROGRAMS[name]["primary"]].append(name)
    cp_lines = ["export const COLLEGE_PROGRAMS = ["]
    for track in ["STEM", "ABM", "HUMSS", "TVL", "GAS"]:
        cp_lines.append(f"  // {track}-oriented")
        for name in by_track[track]:
            cp_lines.append(f'  "{name}",')
    cp_lines.append("] as const;")
    cp_block = "\n".join(cp_lines)
    text = replace_block(text, "export const COLLEGE_PROGRAMS = [", "] as const;", cp_block)

    # 1b. Replace generateStudent routing block (the if/else block that picks label)
    routing_block = emit_generate_student_routing()
    text = replace_block(
        text,
        "  // Determine program based on strongest signals",
        "  const features = [trackCode, gwa, english, math, science, filipino, ict, specialized];",
        "  // Determine program based on strongest signals\n" + routing_block + "\n  const features = [trackCode, gwa, english, math, science, filipino, ict, specialized];",
    )

    # 1c. Replace PROGRAM_INFO block
    info_lines = ["export const PROGRAM_INFO: Record<string, ProgramInfo> = {"]
    for name in PROGRAM_NAMES:
        if name in final_info:
            # Existing entries are stored as raw text starting with '{' and ending
            # with '}' (no trailing comma). Prepend the key and append a comma.
            info_lines.append(f'  {ts_str(name)}: {final_info[name]},')
        elif name in NEW_DATA:
            info_lines.append(emit_program_info_entry(name, NEW_DATA[name]["info"]))
        else:
            raise RuntimeError(f"Missing PROGRAM_INFO for {name}")
    info_lines.append("};")
    info_block = "\n".join(info_lines)
    text = replace_block(text, "export const PROGRAM_INFO: Record<string, ProgramInfo> = {", "};\n\n/** Get program info with fallback */", info_block + "\n\n/** Get program info with fallback */")

    with open(f"{ROOT}/src/lib/ml/training-data.ts", "w") as f:
        f.write(text)
    print(f"  training-data.ts: {len(PROGRAM_NAMES)} programs in PROGRAM_INFO")


def emit_generate_student_routing():
    """Generate the track→program decision logic using `primary` field.

    Strategy: route primarily by `primary` track, with grade-based sub-routing
    that ensures every program can be produced. For tracks with very few
    primary programs (e.g. TVL with only Marine Transportation), expand the
    pool to programs where the track is in the aligned list.
    """
    by_primary = {"STEM": [], "ABM": [], "HUMSS": [], "TVL": [], "GAS": []}
    for name in PROGRAM_NAMES:
        by_primary[PROGRAMS[name]["primary"]].append(name)
    # Programs aligned to each track (broader pool, includes TVL-ICT etc.)
    aligned_to = {"STEM": [], "ABM": [], "HUMSS": [], "TVL": [], "GAS": []}
    for name in PROGRAM_NAMES:
        for t in PROGRAMS[name]["aligned"]:
            base = t.split("-")[0]  # "TVL-ICT" -> "TVL"
            if base in aligned_to:
                aligned_to[base].append(name)

    def arr_literal(items):
        return "[" + ", ".join(f'"{i}"' for i in items) + "]"

    # STEM sub-pools
    stem_cs_it = [p for p in by_primary["STEM"] if any(k in p for k in ["Computer Science", "Information Technology", "Information Systems", "Computer Engineering"])]
    stem_eng = [p for p in by_primary["STEM"] if "Engineering" in p and "Marine" not in p] + ["BS Architecture", "BS Interior Design"]
    stem_health = [p for p in by_primary["STEM"] if any(k in p for k in ["Nursing", "Medical Technology", "Pharmacy", "Midwifery", "Nutrition", "Occupational Therapy", "Physical Therapy", "Radiologic", "Respiratory", "Speech", "Sports Science"])]
    stem_bio = [p for p in by_primary["STEM"] if any(k in p for k in ["Biology", "Molecular Biology"])]
    stem_agri = [p for p in by_primary["STEM"] if any(k in p for k in ["Agriculture", "Agribusiness", "Agroforestry", "Fisheries", "Forestry", "Food Technology", "Environmental Science", "Geology", "Forensic"])]
    stem_math_phys = [p for p in by_primary["STEM"] if any(k in p for k in ["Mathematics", "Applied Mathematics", "Statistics", "Physics", "Applied Physics", "Chemistry"])]
    stem_marine = [p for p in by_primary["STEM"] if "Marine Engineering" in p]
    stem_general = ["BS Computer Science", "BS Information Technology", "BS Biology", "BS Mathematics"]

    # ABM sub-pools
    abm_acct = [p for p in by_primary["ABM"] if "Accountancy" in p or "Accounting" in p]
    abm_bsba = [p for p in by_primary["ABM"] if "Business Administration" in p]
    abm_other = [p for p in by_primary["ABM"] if p not in abm_acct and p not in abm_bsba]
    abm_general = abm_bsba[:3] if abm_bsba else ["BS Business Administration"]

    # HUMSS sub-pools
    humss_comm = [p for p in by_primary["HUMSS"] if any(k in p for k in ["Communication", "Broadcasting", "Journalism", "Mass Communication", "English", "Literature", "Linguistics", "Filipino"])]
    humss_socio = [p for p in by_primary["HUMSS"] if any(k in p for k in ["Psychology", "Political Science", "Philosophy", "Sociology", "Anthropology", "History", "Islamic", "Economics"])]
    humss_pub = [p for p in by_primary["HUMSS"] if any(k in p for k in ["Criminology", "Foreign Service", "International Studies", "Public Administration", "Public Safety", "Social Work", "Community Development"])]
    humss_arts = [p for p in by_primary["HUMSS"] if "Fine Arts" in p or "Library" in p]
    humss_general = ["AB Psychology", "AB Communication", "BS Social Work"] if "AB Psychology" in by_primary["HUMSS"] else by_primary["HUMSS"][:3]

    # TVL pool — primary + aligned (since TVL has only 1 primary program)
    tvl_pool = list(dict.fromkeys(aligned_to["TVL"]))  # unique, preserve order
    # GAS pool — primary + aligned
    gas_pool = list(dict.fromkeys(aligned_to["GAS"]))

    L = []
    L.append('  let label: string;')
    L.append('  if (track === "STEM") {')
    L.append('    if (ict >= 90 && math >= 88) label = pick(' + arr_literal(stem_cs_it) + ');')
    L.append('    else if (math >= 92 && science >= 92) label = pick(' + arr_literal(stem_eng) + ');')
    L.append('    else if (science >= 88 && specialized >= 88) label = pick(' + arr_literal(stem_health + stem_bio) + ');')
    L.append('    else if (science >= 84 && specialized >= 84) label = pick(' + arr_literal(stem_agri) + ');')
    L.append('    else if (math >= 86) label = pick(' + arr_literal(stem_math_phys) + ');')
    L.append('    else if (specialized >= 84) label = pick(' + arr_literal(stem_marine) + ');')
    L.append('    else label = pick(' + arr_literal(stem_general) + ');')
    L.append('  } else if (track === "ABM") {')
    L.append('    if (math >= 88 && specialized >= 90) label = pick(' + arr_literal(abm_acct + ["BS Business Administration Major in Financial Management", "BS Economics", "BS Business Administration Major in Business Economics"]) + ');')
    L.append('    else if (specialized >= 86) label = pick(' + arr_literal(abm_bsba) + ');')
    L.append('    else label = pick(' + arr_literal(abm_other + abm_general) + ');')
    L.append('  } else if (track === "HUMSS") {')
    L.append('    if (english >= 92 && specialized >= 90) label = pick(' + arr_literal(humss_comm) + ');')
    L.append('    else if (specialized >= 88) label = pick(' + arr_literal(humss_socio) + ');')
    L.append('    else if (specialized >= 84) label = pick(' + arr_literal(humss_pub) + ');')
    L.append('    else if (specialized >= 80) label = pick(' + arr_literal(humss_arts) + ');')
    L.append('    else label = pick(' + arr_literal(humss_general) + ');')
    L.append('  } else if (track === "TVL") {')
    L.append('    if (ict >= 92 && math >= 84) label = pick(' + arr_literal([p for p in tvl_pool if "Information" in p or "Computer" in p]) + ');')
    L.append('    else if (specialized >= 86) label = pick(' + arr_literal([p for p in tvl_pool if "Marine" in p or "Engineering" in p]) + ');')
    L.append('    else label = pick(' + arr_literal(tvl_pool[:6] if len(tvl_pool) >= 6 else tvl_pool) + ');')
    L.append('  } else {')
    L.append('    // GAS — broader pool (GAS-aligned programs span multiple tracks)')
    L.append('    if (math >= 86 && english >= 86) label = pick(' + arr_literal([p for p in gas_pool if "Business" in p or "Information" in p or "Education" in p or "Psychology" in p][:6]) + ');')
    L.append('    else if (english >= 88) label = pick(' + arr_literal([p for p in gas_pool if "Education" in p or "Communication" in p or "Psychology" in p or "Physical Education" in p][:6]) + ');')
    L.append('    else label = pick(' + arr_literal([p for p in gas_pool if "Tourism" in p or "Hotel" in p or "Social Work" in p or "Education" in p][:6]) + ');')
    L.append('  }')
    return "\n".join(L)


def replace_block(text, start_marker, end_marker, replacement):
    """Replace text from start_marker to end_marker (inclusive) with replacement."""
    start_idx = text.index(start_marker)
    end_idx = text.index(end_marker, start_idx)
    return text[:start_idx] + replacement + text[end_idx + len(end_marker):]


# ---------------------------------------------------------------------------
# 2. ched-data.ts
# ---------------------------------------------------------------------------
def emit_ched_data():
    with open(f"{ROOT}/src/lib/ml/ched-data.ts") as f:
        text = f.read()

    # 2a. Replace CHED_TRACK_ALIGNMENT block
    ta_lines = ["export const CHED_TRACK_ALIGNMENT: Record<string, string[]> = {"]
    by_track = {"STEM": [], "ABM": [], "HUMSS": [], "TVL": [], "GAS": []}
    for name in PROGRAM_NAMES:
        by_track[PROGRAMS[name]["primary"]].append(name)
    for track in ["STEM", "ABM", "HUMSS", "TVL", "GAS"]:
        ta_lines.append(f"  // {track}-aligned programs")
        for name in by_track[track]:
            aligned = PROGRAMS[name]["aligned"]
            ta_lines.append(f'  "{name}": [' + ", ".join(f'"{a}"' for a in aligned) + "],")
    ta_lines.append("};")
    ta_block = "\n".join(ta_lines)
    text = replace_block(text, "export const CHED_TRACK_ALIGNMENT: Record<string, string[]> = {", "};\n\n/** Normalize a student track", ta_block + "\n\n/** Normalize a student track")

    # 2b. Replace CHED_PROGRAM_INFO block
    ci_lines = ["export const CHED_PROGRAM_INFO: Record<string, ChedProgramInfo> = {"]
    for name in PROGRAM_NAMES:
        if name in final_ched:
            ci_lines.append(f'  {ts_str(name)}: {final_ched[name]},')
        elif name in NEW_DATA:
            ci_lines.append(emit_ched_entry(name, NEW_DATA[name]["ched"]))
        else:
            raise RuntimeError(f"Missing CHED_PROGRAM_INFO for {name}")
    ci_lines.append("};")
    ci_block = "\n".join(ci_lines)
    text = replace_block(text, "export const CHED_PROGRAM_INFO: Record<string, ChedProgramInfo> = {", "};\n\n/** Get CHED info", ci_block + "\n\n/** Get CHED info")

    with open(f"{ROOT}/src/lib/ml/ched-data.ts", "w") as f:
        f.write(text)
    print(f"  ched-data.ts: {len(PROGRAM_NAMES)} programs in CHED_PROGRAM_INFO")


# ---------------------------------------------------------------------------
# 3. ched-algorithm.ts (COHERENCE_HINTS, getRigorTier)
# ---------------------------------------------------------------------------
def emit_ched_algorithm():
    with open(f"{ROOT}/src/lib/ml/ched-algorithm.ts") as f:
        text = f.read()

    # 3a. Replace COHERENCE_HINTS block
    ch_lines = ["const COHERENCE_HINTS: Record<string, string[]> = {"]
    for name in PROGRAM_NAMES:
        if name in NEW_DATA:
            hints = NEW_DATA[name]["coherence"]
        elif name in EXISTING_COHERENCE:
            hints = EXISTING_COHERENCE[name]
        elif name in coherence_existing:
            # Parse the existing TS array literal back to a list
            raw = coherence_existing[name]
            try:
                hints = json.loads(raw.replace("'", '"'))
            except Exception:
                hints = []
        else:
            # Synthesize from program name keywords
            hints = []
            for word in ["Biology", "Chemistry", "Physics", "Mathematics", "Science", "Engineering",
                          "Health", "Business", "Arts", "Education", "Law", "Communication",
                          "Psychology", "History", "English", "Filipino"]:
                if word.lower() in name.lower():
                    hints.append(word)
                    if len(hints) >= 5: break
            if not hints:
                hints = ["Science", "Mathematics", "English"]
        ch_lines.append(f'  {ts_str(name)}: [' + ", ".join(f'"{h}"' for h in hints) + "],")
    ch_lines.append("};")
    ch_block = "\n".join(ch_lines)
    text = replace_block(text, "const COHERENCE_HINTS: Record<string, string[]> = {", "};\n\n// ---------------------------------------------------------------------------\n// Stage implementations", ch_block + "\n\n// ---------------------------------------------------------------------------\n// Stage implementations")

    # 3b. Replace getRigorTier keyword arrays
    # Categorize programs by rigor tier based on NEW_DATA + existing preserved entries
    high_keywords = set()
    rigorous_keywords = set()
    for name in PROGRAM_NAMES:
        if name in NEW_DATA:
            rigor = NEW_DATA[name]["rigor"]
        else:
            # Determine from name patterns
            if any(k in name for k in ["Engineering", "Accountancy", "Architecture", "Nursing", "Medical Technology", "Pharmacy"]):
                rigor = "high"
            elif any(k in name for k in ["Computer Science", "Information Technology", "Information Systems", "Mathematics", "Physics", "Chemistry", "Biology", "Education"]):
                rigor = "rigorous"
            else:
                rigor = "standard"
        if rigor == "high":
            # Add a name-fragment keyword
            for frag in ["Engineering", "Accountancy", "Architecture", "Nursing", "Medical Technology", "Pharmacy",
                         "Criminology", "Physical Therapy", "Occupational Therapy", "Radiologic", "Respiratory",
                         "Midwifery", "Nutrition", "Sanitary", "Geodetic", "Geological", "Metallurgical", "Mining",
                         "Petroleum", "Aeronautical", "Ceramic", "Materials", "Forestry", "Fisheries", "Customs",
                         "Real Estate", "Marine Engineering", "Marine Transportation", "Chemistry"]:
                if frag in name and frag not in ["Engineering"]:  # Engineering too broad, skip
                    high_keywords.add(frag)
            high_keywords.add("Engineering")
            high_keywords.add("Accountancy")
            high_keywords.add("Architecture")
            high_keywords.add("Nursing")
            high_keywords.add("Medical Technology")
            high_keywords.add("Pharmacy")
        elif rigor == "rigorous":
            for frag in ["Computer Science", "Information Technology", "Information Systems", "Mathematics",
                         "Physics", "Chemistry", "Biology", "Education", "Statistics", "Applied Mathematics",
                         "Applied Physics", "Molecular Biology", "Environmental Science", "Geology", "Forensic",
                         "Agriculture", "Agribusiness", "Agroforestry", "Food Technology", "Psychology",
                         "Speech", "Sports Science", "Community Development", "Anthropology", "Broadcasting",
                         "Communication", "Economics", "Journalism", "Linguistics", "Literature", "Philosophy",
                         "Sociology", "Foreign Service", "International Studies", "Public Administration",
                         "Library", "Industrial Design", "Painting", "Sculpture", "Visual Communication",
                         "Interior Design", "Operations Management", "Business Economics", "Human Resource",
                         "Accounting Technology", "Business Administration", "Entrepreneurship"]:
                if frag in name:
                    rigorous_keywords.add(frag)

    # Build getRigorTier replacement
    gwt_lines = []
    gwt_lines.append('  const high = [')
    # Sort for stability
    high_list = sorted(high_keywords)
    for k in high_list:
        gwt_lines.append(f'    "{k}",')
    gwt_lines.append('  ];')
    gwt_lines.append('  const rigorous = [')
    rigorous_list = sorted(rigorous_keywords)
    for k in rigorous_list:
        gwt_lines.append(f'    "{k}",')
    gwt_lines.append('  ];')
    gwt_lines.append('  if (high.some((k) => program.includes(k))) {')
    gwt_lines.append('    return { tier: "high", gwaThreshold: 85, label: "Highly rigorous (5-year / board exam)" };')
    gwt_lines.append('  }')
    gwt_lines.append('  if (rigorous.some((k) => program.includes(k))) {')
    gwt_lines.append('    return { tier: "rigorous", gwaThreshold: 82, label: "Rigorous (analytical / professional)" };')
    gwt_lines.append('  }')
    gwt_lines.append('  return { tier: "standard", gwaThreshold: 80, label: "Standard baccalaureate" };')
    gwt_lines.append('}')
    gwt_block = "\n".join(gwt_lines)

    text = replace_block(text,
        "  const high = [",
        "  return { tier: \"standard\", gwaThreshold: 80, label: \"Standard baccalaureate\" };\n}",
        gwt_block)

    with open(f"{ROOT}/src/lib/ml/ched-algorithm.ts", "w") as f:
        f.write(text)
    print(f"  ched-algorithm.ts: {len(PROGRAM_NAMES)} programs in COHERENCE_HINTS; high={len(high_list)} rigorous={len(rigorous_list)} keywords")


# ---------------------------------------------------------------------------
# 4. student-profile.ts (PROGRAM_PROFILES)
# ---------------------------------------------------------------------------
def emit_student_profile():
    with open(f"{ROOT}/src/lib/ml/student-profile.ts") as f:
        text = f.read()

    pp_lines = ["export const PROGRAM_PROFILES: Record<string, ProgramProfile> = {"]
    for name in PROGRAM_NAMES:
        if name in final_profiles:
            pp_lines.append(f'  {ts_str(name)}: {final_profiles[name]},')
        elif name in NEW_DATA:
            pp_lines.append(emit_profile_entry(name, NEW_DATA[name]["profile"]))
        else:
            raise RuntimeError(f"Missing PROGRAM_PROFILE for {name}")
    pp_lines.append("};")
    pp_block = "\n".join(pp_lines)
    text = replace_block(text, "export const PROGRAM_PROFILES: Record<string, ProgramProfile> = {", "};\n\n// ---------------------------------------------------------------------------\n// Scoring logic", pp_block + "\n\n// ---------------------------------------------------------------------------\n// Scoring logic")

    with open(f"{ROOT}/src/lib/ml/student-profile.ts", "w") as f:
        f.write(text)
    print(f"  student-profile.ts: {len(PROGRAM_NAMES)} programs in PROGRAM_PROFILES")


# ---------------------------------------------------------------------------
# Run
# ---------------------------------------------------------------------------
print("Emitting training-data.ts...")
emit_training_data()
print("Emitting ched-data.ts...")
emit_ched_data()
print("Emitting ched-algorithm.ts...")
emit_ched_algorithm()
print("Emitting student-profile.ts...")
emit_student_profile()
print("Done.")
