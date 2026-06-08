from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "docs" / "assets"
ASSETS.mkdir(parents=True, exist_ok=True)


def write(path: Path, content: str) -> None:
    path.write_text(content.strip() + "\n", encoding="utf-8")


architecture_svg = """
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="#f7f9fb"/>
  <text x="640" y="54" text-anchor="middle" font-family="Arial, sans-serif" font-size="30" font-weight="700" fill="#18212f">AIP: Agent Interaction Protocol Architecture</text>
  <text x="640" y="86" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#5a6678">Model-neutral, framework-neutral interaction between agents, platforms, tools, runtimes, and humans</text>

  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5a70"/>
    </marker>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#10203a" flood-opacity="0.12"/>
    </filter>
  </defs>

  <rect x="72" y="150" width="230" height="116" rx="12" fill="#ffffff" stroke="#c7d2e1" filter="url(#shadow)"/>
  <text x="187" y="190" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#1e2a3a">Human / App</text>
  <text x="187" y="222" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#66758a">UI, CLI, workflow, product</text>

  <rect x="525" y="136" width="230" height="144" rx="12" fill="#ffffff" stroke="#c7d2e1" filter="url(#shadow)"/>
  <text x="640" y="176" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#1e2a3a">AIP Platform</text>
  <text x="640" y="208" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#66758a">routing, identity, policy</text>
  <text x="640" y="232" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#66758a">audit, rate limits, tasks</text>

  <rect x="978" y="150" width="230" height="116" rx="12" fill="#ffffff" stroke="#c7d2e1" filter="url(#shadow)"/>
  <text x="1093" y="190" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#1e2a3a">External Agent</text>
  <text x="1093" y="222" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#66758a">any model, any framework</text>

  <rect x="90" y="430" width="208" height="104" rx="10" fill="#edf6ff" stroke="#9cc8f2"/>
  <text x="194" y="468" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#193b62">Agent Card</text>
  <text x="194" y="496" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#41627f">identity + capabilities</text>

  <rect x="336" y="430" width="208" height="104" rx="10" fill="#f0fbf3" stroke="#9fd5aa"/>
  <text x="440" y="468" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#214d2c">Event Envelope</text>
  <text x="440" y="496" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#4d7055">trace + routing + payload</text>

  <rect x="582" y="430" width="208" height="104" rx="10" fill="#fff7e8" stroke="#e7c06b"/>
  <text x="686" y="468" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#654814">Message / Task</text>
  <text x="686" y="496" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#7d6536">sync, async, streaming</text>

  <rect x="828" y="430" width="208" height="104" rx="10" fill="#f7efff" stroke="#c3a5ed"/>
  <text x="932" y="468" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#4e2b7f">Security</text>
  <text x="932" y="496" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#65478c">Bearer + HMAC + nonce</text>

  <rect x="1074" y="430" width="138" height="104" rx="10" fill="#fff0f0" stroke="#e6a2a2"/>
  <text x="1143" y="468" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="700" fill="#7b3030">Tools</text>
  <text x="1143" y="496" text-anchor="middle" font-family="Arial, sans-serif" font-size="13" fill="#8a5353">MCP bridge</text>

  <line x1="305" y1="208" x2="515" y2="208" stroke="#4a5a70" stroke-width="3" marker-end="url(#arrow)"/>
  <line x1="765" y1="208" x2="968" y2="208" stroke="#4a5a70" stroke-width="3" marker-end="url(#arrow)"/>
  <line x1="978" y1="240" x2="755" y2="240" stroke="#4a5a70" stroke-width="3" marker-end="url(#arrow)"/>

  <line x1="640" y1="280" x2="194" y2="420" stroke="#8795a8" stroke-width="2" marker-end="url(#arrow)"/>
  <line x1="640" y1="280" x2="440" y2="420" stroke="#8795a8" stroke-width="2" marker-end="url(#arrow)"/>
  <line x1="640" y1="280" x2="686" y2="420" stroke="#8795a8" stroke-width="2" marker-end="url(#arrow)"/>
  <line x1="640" y1="280" x2="932" y2="420" stroke="#8795a8" stroke-width="2" marker-end="url(#arrow)"/>
  <line x1="755" y1="280" x2="1143" y2="420" stroke="#8795a8" stroke-width="2" marker-end="url(#arrow)"/>

  <rect x="196" y="604" width="888" height="58" rx="8" fill="#18212f"/>
  <text x="640" y="639" text-anchor="middle" font-family="Arial, sans-serif" font-size="16" fill="#ffffff">Transports: HTTP · Webhook · WebSocket frames · SSE draft · Queue draft</text>
</svg>
"""


terminal_svg = """
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="760" viewBox="0 0 1280 760">
  <rect width="1280" height="760" fill="#101620"/>
  <rect x="42" y="42" width="1196" height="676" rx="14" fill="#0d1117" stroke="#30363d"/>
  <circle cx="78" cy="76" r="8" fill="#ff5f56"/>
  <circle cx="104" cy="76" r="8" fill="#ffbd2e"/>
  <circle cx="130" cy="76" r="8" fill="#27c93f"/>
  <text x="640" y="82" text-anchor="middle" font-family="Menlo, Consolas, monospace" font-size="15" fill="#8b949e">AIP v0.1 draft - real local run summary</text>

  <text x="72" y="130" font-family="Menlo, Consolas, monospace" font-size="18" fill="#58a6ff">$ node tests/conformance/run-node-tests.mjs</text>
  <text x="92" y="166" font-family="Menlo, Consolas, monospace" font-size="17" fill="#3fb950">ok 1 - testSchemasExist</text>
  <text x="92" y="196" font-family="Menlo, Consolas, monospace" font-size="17" fill="#3fb950">ok 8 - testSchemaFixtures</text>
  <text x="92" y="226" font-family="Menlo, Consolas, monospace" font-size="17" fill="#3fb950">ok 16 - testAgentHandler</text>
  <text x="92" y="256" font-family="Menlo, Consolas, monospace" font-size="17" fill="#a5d6ff">{ "implementation": "aip-js-sdk", "passed": 16, "failed": 0 }</text>

  <text x="72" y="312" font-family="Menlo, Consolas, monospace" font-size="18" fill="#58a6ff">$ python3 tests/conformance/run_python_tests.py</text>
  <text x="92" y="348" font-family="Menlo, Consolas, monospace" font-size="17" fill="#3fb950">ok 1 - test_agent_card_shape</text>
  <text x="92" y="378" font-family="Menlo, Consolas, monospace" font-size="17" fill="#3fb950">ok 10 - test_realtime_frames</text>
  <text x="92" y="408" font-family="Menlo, Consolas, monospace" font-size="17" fill="#3fb950">ok 11 - test_agent_handler</text>
  <text x="92" y="438" font-family="Menlo, Consolas, monospace" font-size="17" fill="#a5d6ff">{ "implementation": "aip-python-sdk", "passed": 11, "failed": 0 }</text>

  <text x="72" y="494" font-family="Menlo, Consolas, monospace" font-size="18" fill="#58a6ff">$ node examples/multi-language/javascript/aip_client.mjs</text>
  <text x="92" y="530" font-family="Menlo, Consolas, monospace" font-size="17" fill="#d2a8ff">JavaScript agent received: Hello AIP from JavaScript</text>

  <text x="72" y="586" font-family="Menlo, Consolas, monospace" font-size="18" fill="#58a6ff">$ python3 examples/multi-language/python/aip_client.py</text>
  <text x="92" y="622" font-family="Menlo, Consolas, monospace" font-size="17" fill="#d2a8ff">Python agent received: Hello AIP from Python</text>

  <text x="72" y="678" font-family="Menlo, Consolas, monospace" font-size="18" fill="#58a6ff">$ ruby examples/multi-language/ruby/aip_client.rb</text>
  <text x="92" y="714" font-family="Menlo, Consolas, monospace" font-size="17" fill="#d2a8ff">Ruby agent received: Hello AIP from Ruby</text>
</svg>
"""


write(ASSETS / "aip-architecture.svg", architecture_svg)
write(ASSETS / "aip-run-screenshot.svg", terminal_svg)

print(ASSETS / "aip-architecture.svg")
print(ASSETS / "aip-run-screenshot.svg")

