import { transitionTask } from "../../sdks/js/src/index.js";
import agentCard from "./agent-card.json" with { type: "json" };

function createTask(topic) {
  const now = "2026-04-26T10:30:00Z";

  return {
    task_id: "task_research_example",
    type: "research.report.generate",
    status: "created",
    created_by: {
      type: "user",
      id: "user_example"
    },
    assigned_to: {
      type: "agent",
      id: agentCard.agent_id
    },
    input: {
      topic
    },
    output: null,
    progress: {
      percent: 0,
      message: "Task created"
    },
    created_at: now,
    updated_at: now,
    deadline_at: "2026-04-26T11:30:00Z"
  };
}

function withProgress(task, percent, message) {
  return {
    ...task,
    progress: {
      percent,
      message
    }
  };
}

function completeResearchTask(task) {
  const topic = task.input.topic;

  return {
    ...task,
    status: "completed",
    updated_at: "2026-04-26T10:33:00Z",
    progress: {
      percent: 100,
      message: "Report completed"
    },
    output: {
      content: [
        {
          type: "text/markdown",
          text: [
            `# ${topic}`,
            "",
            "## Summary",
            "",
            "AIP should define interoperable agent identity, event envelopes, messages, tasks, transports, and security controls.",
            "",
            "## Key Points",
            "",
            "- Agent Card enables capability discovery.",
            "- Event Envelope enables routing, tracing, and idempotency.",
            "- Task lifecycle enables long-running and asynchronous work.",
            "- HMAC, nonce, and idempotency reduce common integration risks.",
            "",
            "## References",
            "",
            "- AIP Core Specification v0.1",
            "- AIP Transport Specification v0.1",
            "- AIP Threat Model v0.1"
          ].join("\n")
        }
      ],
      references: [
        {
          title: "AIP Core Specification v0.1",
          uri: "aip://specs/core"
        },
        {
          title: "AIP Transport Specification v0.1",
          uri: "aip://specs/transport"
        }
      ]
    }
  };
}

let task = createTask("Agent Interaction Protocol");
console.log(JSON.stringify({ event: "task.created", task }, null, 2));

task = transitionTask(task, "accepted", "2026-04-26T10:30:10Z");
task = withProgress(task, 10, "Task accepted");
console.log(JSON.stringify({ event: "task.accepted", task }, null, 2));

task = transitionTask(task, "running", "2026-04-26T10:30:30Z");
task = withProgress(task, 60, "Drafting report");
console.log(JSON.stringify({ event: "task.progress.updated", task }, null, 2));

task = completeResearchTask(task);
console.log(JSON.stringify({ event: "task.completed", task }, null, 2));

