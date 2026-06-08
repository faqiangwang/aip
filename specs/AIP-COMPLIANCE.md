# AIP Compliance Guide v0.1

Status: Draft

This document is a product and engineering compliance guide, not legal advice. AIP maintainers and implementers should consult qualified counsel before launching regulated, public, cross-border, or high-impact services.

## 1. Compliance Position

AIP is a communication protocol. A protocol specification is generally lawful by itself. Compliance risk appears when an implementation processes personal data, generates content for the public, invokes tools, controls external systems, makes decisions, stores user data, transfers data across borders, or operates in regulated sectors.

Therefore, AIP should define compliance hooks and safety requirements, but each deployment remains responsible for its own legal obligations.

## 2. Responsibility Model

### 2.1 Protocol Maintainer

Responsible for:

- publishing clear specifications
- documenting security expectations
- providing conformance tests
- maintaining vulnerability disclosure process
- avoiding misleading safety or compliance claims
- documenting limitations

Not responsible for:

- every third-party implementation
- every agent behavior
- every downstream tool result
- business-specific legal review

### 2.2 Agent Provider

Responsible for:

- agent behavior
- model and tool selection
- data processing choices
- prompt, memory, and retrieval configuration
- output safety
- user disclosures where applicable
- compliance with applicable laws

### 2.3 Platform Provider

Responsible for:

- identity and access control
- routing and storage
- moderation and governance
- tenant isolation
- user consent and notices where applicable
- audit and incident handling

### 2.4 Tool Provider

Responsible for:

- tool security
- tool output accuracy where promised
- permission boundaries
- side-effect disclosure
- credential management

### 2.5 End User or Operator

Responsible for:

- lawful use
- correct configuration
- human review where required
- not using agents for prohibited purposes

## 3. Privacy Requirements

AIP implementations that process personal data should support:

- data minimization
- purpose limitation
- lawful basis tracking where required
- consent tracking where required
- user access request support
- deletion request support
- retention policy
- data export
- redaction
- tenant isolation
- encryption in transit
- encryption at rest for sensitive data
- processor/subprocessor records where applicable

Recommended metadata:

```json
{
  "metadata": {
    "data_classification": "personal_data",
    "retention_policy": "30d",
    "purpose": "task_execution",
    "consent_id": "consent_01J00000000000000000000000"
  }
}
```

## 4. GDPR-Oriented Checklist

If a deployment processes personal data of people in the EU or otherwise falls under GDPR, it should evaluate:

- lawful basis for processing
- transparency notice
- purpose limitation
- data minimization
- storage limitation
- security of processing
- data subject rights
- controller and processor roles
- data processing agreements
- cross-border transfer mechanism
- automated decision-making risk
- data protection impact assessment for high-risk processing

AIP should provide protocol-level support for deletion, export, retention, redaction, and audit, but the deployment must define the actual legal basis and operational process.

## 5. EU AI Act-Oriented Checklist

If an implementation or service is offered in the EU, assess whether it involves:

- general-purpose AI model obligations
- high-risk AI system use
- prohibited practices
- transparency requirements for AI interaction
- synthetic content labeling requirements
- copyright policy obligations
- technical documentation requirements
- risk management and post-market monitoring
- serious incident reporting

AIP should not claim automatic EU AI Act compliance. It should instead provide:

- Agent Card transparency fields
- model/provider metadata fields
- audit logs
- risk classification metadata
- human oversight hooks
- incident event types
- content provenance metadata

Recommended Agent Card metadata:

```json
{
  "metadata": {
    "ai_act_risk_hint": "limited",
    "human_oversight_supported": true,
    "synthetic_content_labeling_supported": true,
    "model_provider": "openai-compatible"
  }
}
```

## 6. China-Oriented Checklist

If a deployment provides generative AI services to the public in mainland China, assess requirements related to:

- generative AI service management
- algorithm recommendation rules
- deep synthesis rules
- personal information protection
- data security
- cybersecurity
- content safety
- real-name or account management requirements where applicable
- model/service filing or security assessment where applicable
- labeling requirements for synthetic content where applicable

AIP should provide:

- content moderation hooks
- audit logs
- user and agent identity fields
- output labeling metadata
- data retention controls
- deletion and correction support
- policy violation events

Recommended output metadata:

```json
{
  "metadata": {
    "synthetic_content": true,
    "label_required": true,
    "moderation_status": "passed"
  }
}
```

## 7. United States-Oriented Checklist

US compliance depends heavily on sector and state.

Assess whether the deployment involves:

- health data
- financial advice or transactions
- employment decisions
- education records
- children data
- biometric data
- consumer privacy laws
- deceptive design or misleading AI claims
- unfair or deceptive practices
- cybersecurity obligations

AIP should provide:

- clear agent identity metadata
- human oversight events
- audit logs
- policy metadata
- sensitive data labels
- high-impact action controls

## 8. High-Risk Domains

AIP implementations should require enhanced controls before use in:

- medical diagnosis or treatment
- legal advice
- financial advice or trading
- insurance eligibility
- employment screening
- education admissions or grading
- law enforcement
- identity verification
- biometric recognition
- critical infrastructure
- physical device control
- child-facing services

Enhanced controls:

- human oversight
- domain expert review
- audit logs
- explainability or rationale fields where appropriate
- risk assessment
- stronger authentication
- stricter data retention
- incident response process

## 9. Content Safety

AIP should support moderation without embedding one universal policy into the protocol.

Recommended event types:

- `moderation.review.requested`
- `moderation.review.completed`
- `policy.violation.detected`
- `content.label.created`
- `incident.report.created`

Recommended fields:

```json
{
  "safety": {
    "moderation_status": "pending",
    "policy_tags": ["self_harm", "medical"],
    "review_required": true
  }
}
```

## 10. Data Retention

Implementations should define retention for:

- messages
- task inputs
- task outputs
- files
- tool call arguments
- tool call results
- traces
- audit logs
- memory
- embeddings

Retention must balance privacy, safety, debugging, legal hold, and user expectations.

## 11. Cross-Border Data Transfer

If messages, files, logs, or model calls cross jurisdictions, the deployment should assess:

- user notice
- contractual transfer mechanism
- local data residency requirements
- subprocessors
- encryption
- access controls
- government access risk
- data localization rules

AIP should allow deployments to tag:

```json
{
  "metadata": {
    "data_region": "eu",
    "allowed_regions": ["eu"],
    "cross_border_transfer_allowed": false
  }
}
```

## 12. Open Source Compliance

If AIP is released as an open source project:

- choose a license
- include contributor license policy if needed
- include security policy
- include code of conduct if community-facing
- avoid copying incompatible licensed content
- document third-party dependencies
- generate SBOM for SDKs where practical
- define trademark usage if AIP becomes a public brand

Recommended licenses:

- Specification: CC BY 4.0 or Apache-2.0.
- SDKs and code: Apache-2.0 or MIT.

## 13. Compliance-by-Design Requirements for AIP

AIP should include these protocol hooks:

- `data_classification`
- `retention_policy`
- `purpose`
- `consent_id`
- `data_region`
- `synthetic_content`
- `label_required`
- `human_oversight_required`
- `risk_level`
- `policy_tags`
- `audit_log_id`
- `incident_id`

## 14. Launch Readiness Checklist

Before a public launch:

- Legal review completed.
- Privacy notice prepared.
- Terms of service prepared.
- Acceptable use policy prepared.
- Security policy prepared.
- Vulnerability disclosure channel prepared.
- Data retention policy prepared.
- Incident response process prepared.
- DPA/subprocessor list prepared where needed.
- Moderation process prepared where needed.
- High-risk domain restrictions defined.
- SDK license and dependency review completed.
- Conformance tests passed.
- Threat model reviewed.

## 15. External References

Useful references:

- NIST AI Risk Management Framework and NIST Generative AI Profile.
- OWASP Top 10 for LLM Applications.
- OWASP MCP Top 10.
- EU AI Act official guidance and GPAI obligations.
- GDPR principles and data subject rights.
- China Interim Measures for Generative AI Services.

