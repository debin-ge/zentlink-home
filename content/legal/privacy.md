---
title: "Privacy Policy"
description: "What stays on your machines, what the mobile app sends, what the encrypted relay can see, and what Zentlink Hub stores."
lastUpdated: "2026-12-04"
---

Zentlink is local-first. Installing or using the open-source software does not send us your code, prompts, files, terminal output, or agent conversations. This policy explains the separate data boundaries for local Zentlink, the Zentlink mobile app, the optional official relay, the hosted Zentlink Hub, and zentic.sh.

## Who is responsible

Zentlink is run by an independent developer (the developer named as the seller on Zentlink's App Store page), who is the data controller for personal data processed through the official Zentlink website, relay, and hosted Hub. Contact: {{email}}.

Independently self-hosted daemons, Hubs, and relays are controlled by their operators and are not covered by this policy.

## Local Zentlink apps and daemons

Zentlink runs on your machines. Daemons always run on devices you control; we do not host daemons or run agents for you. Zentlink does not send us analytics, telemetry, advertising identifiers, or crash reports.

Packaged desktop apps check GitHub Releases for updates. GitHub receives the ordinary network information needed to answer that request under its own privacy policy.

Agents such as Claude Code, Codex, and OpenCode communicate with their providers using credentials on your machine. Zentlink does not manage or intercept those provider API calls.

## Zentlink mobile app

The iOS app is a client for daemons you run or are given access to. It has no Zentlink account and includes no analytics, advertising, or crash reporting.

- Camera: used only to scan pairing QR codes. Images are processed on your device and are not stored or sent.
- Microphone: used only when you dictate or use voice mode. Audio is sent to the daemon you are connected to, which transcribes it locally or with the speech provider you configured there.
- Photos and files: only items you choose are sent, as attachments, to the daemon you are connected to.
- Notifications: if you allow them, the app registers a push token with the daemon you are connected to. When an agent finishes or needs you, that daemon sends the notification, including its title and text, which can contain a short preview of the agent's latest message or pending request, through Expo's push service and Apple Push Notification service, which process it to deliver it. You can turn notifications off in iOS Settings.
- Connection settings are stored on your device and are removed when you delete the app.

## The official relay

The relay is optional. To connect your client and daemon, it processes:

- Network information needed to route connections, such as IP addresses
- Session identifiers and public handshake keys
- Message sizes and aggregate bandwidth
- Temporary connection and routing state

Your client and daemon encrypt application traffic end-to-end with NaCl box encryption. The relay carries ciphertext and cannot read your code, prompts, terminal output, or agent conversations. Payloads exist in relay memory only while being forwarded. We do not store message contents. Our servers may keep logs and aggregate metrics for security, capacity planning, and troubleshooting.

## Zentlink Hub

When you create or use a hosted Hub account, we process:

- Your name, email, account credentials, sessions, IP address, and user agent
- Your organization, members, roles, invitations (including the email addresses of people you invite), API keys, and daemon registrations
- Identifiers and credentials for services you connect
- Webhook events, messages, comments, attachment metadata, and related context received from those services
- Workflow configurations and their revision history (including commit authors), trigger inputs, prompts, outputs, agent conversations, execution state, activity, and audit records

Your repositories, local files, and agent-provider credentials remain on your infrastructure unless a workflow explicitly sends information to Hub or a connected service. Hub does not provide AI inference.

## Who controls workflow data

Zentlink controls account, security, and service-operation data. When an organization uses Hub to process personal data in its workflows, that organization decides why the data is processed and Zentlink processes it on the organization's behalf.

## Why we process data

We process data to:

- Provide accounts, Hub workflows, relay connectivity, and support
- Authenticate users, daemons, and connected services
- Prevent abuse and protect the services
- Maintain operational and audit records
- Meet legal obligations

The legal bases are performance of our contract with you, our legitimate interests in operating and protecting the services, and compliance with legal obligations.

## Service providers

The official relay, Hub, and website run on a virtual server we rent from a cloud hosting provider. We use GitHub for software releases and connected GitHub features. Mobile app notifications pass through Expo's push service and Apple Push Notification service, as described under Zentlink mobile app. Slack, Discord, Linear, and other services receive data only when you choose to connect or use them.

The plugins page on zentic.sh shows images that plugin authors host on other services. Your browser loads them directly from those services, which receive your IP address.

Our service providers may process data outside the country or region where you live.

We do not sell personal data, share it with advertisers, or use it to train AI models.

## Retention and deletion

We keep account and organization data while your account remains active. We retain operational, workflow, and audit records while needed to provide and protect the service. Records the law requires us to keep are kept for as long as it requires. Short-lived authorization codes and sessions expire automatically.

You can request account deletion by emailing us. Some records may remain where the law requires it or where they form part of another organization's legitimate audit history.

## Cookies

The website sets no cookies and uses no analytics or advertising. It remembers your language choice in your browser's local storage. Hub uses the session and security cookies needed to sign you in and operate your account, plus one cookie that remembers whether its sidebar is open.

## Your rights

Depending on applicable law, you may request access, correction, deletion, restriction, objection, or portability of your personal data. Email {{email}}. You can also lodge a complaint with the data protection authority where you live.

## Security

We use access controls, encrypted transport, and limited service permissions. No online service can guarantee absolute security. Read Zentlink's [security model](/docs/security) or report a vulnerability privately to {{email}}.

## Children

The official services are intended for developers and are not directed at children.

## Changes

We will update this page and its date when our services or data practices materially change.
