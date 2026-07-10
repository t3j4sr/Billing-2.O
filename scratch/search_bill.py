import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

log_path = r"C:\Users\t3j4s\.gemini\antigravity-ide\brain\9121ae5d-f07c-4ba2-8cb0-4cde6030b402\.system_generated\logs\transcript.jsonl"

with open(log_path, 'r', encoding='utf-8') as f:
    for line in f:
        obj = json.loads(line)
        content = obj.get('content', '')
        if 'bills?buyer_name=ilike.Altius' in content and 'RUN_COMMAND' in obj.get('type', ''):
            print(f"Step {obj.get('step_index')} is a RUN_COMMAND for bills. Content:")
            print(content[:500])
        elif obj.get('step_index') in [126, 127, 128, 129, 130]:
            print(f"Step {obj.get('step_index')} ({obj.get('type')}):")
            print(content[:500])
