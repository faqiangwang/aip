require "digest"
require "json"
require "openssl"

SECRET = "demo_secret"

def sha256_hex(value)
  Digest::SHA256.hexdigest(value)
end

def sign_request(method:, path:, timestamp:, nonce:, raw_body:)
  base_string = [
    method.upcase,
    path,
    timestamp,
    nonce,
    sha256_hex(raw_body)
  ].join("\n")

  "sha256=#{OpenSSL::HMAC.hexdigest('SHA256', SECRET, base_string)}"
end

message = {
  message_id: "msg_ruby_demo",
  conversation_id: "conv_multi_language",
  role: "user",
  content: [
    {
      type: "text/plain",
      text: "Hello AIP from Ruby"
    }
  ]
}

raw_body = JSON.generate(message)
timestamp = "2026-04-26T10:30:00Z"
nonce = "nonce_ruby_demo"
headers = {
  Authorization: "Bearer demo_api_key",
  "X-AIP-Key-Id": "demo_key",
  "X-AIP-Timestamp": timestamp,
  "X-AIP-Nonce": nonce,
  "X-AIP-Signature-256": sign_request(
    method: "POST",
    path: "/aip/v1/messages",
    timestamp: timestamp,
    nonce: nonce,
    raw_body: raw_body
  ),
  "Idempotency-Key": "idem_ruby_demo"
}

reply = {
  message_id: "msg_ruby_reply",
  conversation_id: message[:conversation_id],
  role: "agent",
  content: [
    {
      type: "text/plain",
      text: "Ruby agent received: #{message[:content][0][:text]}"
    }
  ]
}

puts JSON.pretty_generate({ language: "ruby", headers: headers, message: message, reply: reply })

