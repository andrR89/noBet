"""Compile local snapshots into Chrome rules. Sources and licenses are in FONTES.md."""
import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
EXT = ROOT / "extensao"
VALID = re.compile(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?")
CHUNK = 500
DOMAINS_PER_FILE = 300_000
SOURCES = ("hagezi",)


def load_domains(path):
    with path.open(encoding="utf-8", errors="replace") as source:
        for line in source:
            fields = line.partition("#")[0].split()
            if len(fields) == 2 and fields[0] in {"0.0.0.0", "127.0.0.1"}:
                fields = fields[1:]
            if len(fields) != 1:
                continue
            host = fields[0].lower().rstrip(".")
            if len(host) <= 253 and VALID.fullmatch(host):
                yield host


def covered(host, domains):
    suffix = host
    while "." in suffix:
        if suffix in domains:
            return True
        suffix = suffix.split(".", 1)[1]
    return False


def make_rules(domains):
    rules = []
    for offset in range(0, len(domains), CHUNK):
        subset = domains[offset:offset + CHUNK]
        rules.extend([
            {"id": len(rules) + 1,
             "action": {"type": "redirect", "redirect": {"extensionPath": "/bloqueado.html"}},
             "condition": {"requestDomains": subset, "resourceTypes": ["main_frame"]}},
            {"id": len(rules) + 2, "action": {"type": "block"},
             "condition": {"requestDomains": subset, "resourceTypes": ["sub_frame"]}},
        ])
    return rules


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("snapshots", type=Path)
    args = parser.parse_args()
    manifest_path = EXT / "manifest.json"
    manifest = json.loads(manifest_path.read_text())
    resources = []
    stats = {}
    seen = set()
    sources = {"local": {"bet.br"}}
    for name in SOURCES:
        path = args.snapshots / f"{name}.txt"
        if path.is_file():
            sources[name] = set(load_domains(path))

    rules_dir = EXT / "regras"
    rules_dir.mkdir(exist_ok=True)
    for name, domains in sources.items():
        # A parent domain also matches its subdomains in Chrome.
        unique = [domain for domain in sorted(domains) if not covered(domain, seen)
                  and not covered(domain.split(".", 1)[1], domains)]
        seen.update(unique)
        stats[name] = len(unique)
        for offset in range(0, len(unique), DOMAINS_PER_FILE):
            identifier = f"{name}_{offset // DOMAINS_PER_FILE + 1}"
            path = rules_dir / f"{identifier}.json"
            rules = make_rules(unique[offset:offset + DOMAINS_PER_FILE])
            path.write_text(json.dumps(rules, separators=(",", ":")) + "\n")
            resources.append({"id": identifier, "enabled": True, "path": f"regras/{path.name}"})

    active = {EXT / item["path"] for item in resources}
    for path in rules_dir.glob("*.json"):
        if path not in active:
            path.unlink()
    manifest["declarative_net_request"]["rule_resources"] = resources
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
    (EXT / "cobertura.json").write_text(json.dumps(stats, indent=2) + "\n")
    print(json.dumps(stats), f"total={sum(stats.values()):,}")


if __name__ == "__main__":
    main()
