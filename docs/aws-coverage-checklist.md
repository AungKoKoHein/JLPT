# AWS coverage checklist

Baseline inventory: 2026-12-07. Presence of a topic is not proof of complete exam coverage.

Updated 2026-12-08: all 118 names from the refreshed official service list are present; thirteen shared supplements, eighteen diagrams and thirteen labs are implemented. See `aws-completion-report.md` for evidence and the still-unfinished exhaustive content/question review.

| Chapter | Existing coverage | Audit action |
|---|---|---|
| 1 | Requirements, Responsibilities and Failure Boundaries | Preserve; check linked supplements and current service conditions |
| 2 | IAM Permissions, Roles and Sessions | Preserve; check linked supplements and current service conditions |
| 3 | Workforce Identity and Multi-account Governance | Preserve; check linked supplements and current service conditions |
| 4 | VPC Design and Network Traffic Controls | Preserve; check linked supplements and current service conditions |
| 5 | Private Service Access and Hybrid Connectivity | Preserve; check linked supplements and current service conditions |
| 6 | Application Identity, Edge Protection and Secrets | Preserve; check linked supplements and current service conditions |
| 7 | Storage Authorization, Encryption and TLS | Preserve; check linked supplements and current service conditions |
| 8 | Data Retention, Backup and Recovery Boundaries | Preserve; check linked supplements and current service conditions |
| 9 | Audit Evidence, Detection and Security Review | Preserve; check linked supplements and current service conditions |
| 10 | Application Boundaries, State and Managed Capabilities | Preserve; check linked supplements and current service conditions |
| 11 | Compute Runtimes and Repeatable Deployment | Preserve; check linked supplements and current service conditions |
| 12 | Queues, Events and Stateful Workflows | Preserve; check linked supplements and current service conditions |
| 13 | Safe Scaling, Concurrency and Dependency Recovery | Preserve; check linked supplements and current service conditions |
| 14 | Storage and Database Behavior During Failures | Preserve; check linked supplements and current service conditions |
| 15 | Health-aware Traffic and Resilient Network Paths | Preserve; check linked supplements and current service conditions |
| 16 | Recovery Objectives, Strategies and Constrained Migrations | Preserve; check linked supplements and current service conditions |
| 17 | Operational Evidence and Proving Recovery Readiness | Preserve; check linked supplements and current service conditions |
| 18 | Object and Block Storage Performance | Preserve; check linked supplements and current service conditions |
| 19 | Shared Filesystems and Hybrid Working Sets | Preserve; check linked supplements and current service conditions |
| 20 | Compute Sizing, Parallel Work and Execution Placement | Preserve; check linked supplements and current service conditions |
| 21 | Relational Access Paths and Elastic Capacity | Preserve; check linked supplements and current service conditions |
| 22 | DynamoDB, Caches and Purpose-built Query Models | Preserve; check linked supplements and current service conditions |
| 23 | Scalable Topology, Hybrid Bandwidth and Global Delivery | Preserve; check linked supplements and current service conditions |
| 24 | Moving Files, Events and Database Changes | Preserve; check linked supplements and current service conditions |
| 25 | Governed Lakes, Transformation and Analytical Outputs | Preserve; check linked supplements and current service conditions |
| 26 | Billing Evidence, Allocation and Controlled Cost Decisions | Preserve; check linked supplements and current service conditions |
| 27 | Compute Purchasing, Utilization and Capacity Economics | Preserve; check linked supplements and current service conditions |
| 28 | Storage Lifecycle, Object Granularity and Provisioned Performance | Preserve; check linked supplements and current service conditions |
| 29 | Database Capacity, Copies and Migration Economics | Preserve; check linked supplements and current service conditions |
| 30 | Tracing Traffic Charges Through a Complete Network Path | Preserve; check linked supplements and current service conditions |

## Exam task mapping

| Task | Chapters | Implemented coverage and review boundary |
|---|---|---|
| 1.1 Identity/access | 1–3 | Existing role/session/org sections; cross-account and multi-account diagrams; IAM lab. Full claim/language review remains. |
| 1.2 Workload security | 4–6, 9 | `security-choices`, CloudHSM/KMS and Firewall Manager comparisons; SG/NACL and subnet labs. |
| 1.3 Data protection | 7–9 | Existing encryption/retention sections; `security-choices` and `s3-classes`; versioning lab and reviewed retention questions. |
| 2.1 Scalable/decoupled design | 10–13 | `scaling`, `api-concurrency`, `compute-placement`; queue/fan-out/EventBridge diagrams and messaging labs. |
| 2.2 HA/fault tolerance | 14–17 | Existing RDS/Aurora/DR sections; 18 diagram failure notes, failover/replica and file-storage scenarios. Paper/lab instructions were reviewed, not live-provisioned. |
| 3.1 Storage performance | 18–19 | `ebs-types`, `s3-classes`; existing shared filesystem comparisons. EFS individual-file limit issue flagged in source Q52. |
| 3.2 Elastic compute | 11, 13, 20 | `compute-placement`, `scaling`, `api-concurrency`; Batch/Beanstalk/Outposts; ALB/ASG lab. |
| 3.3 Database performance | 21–22 | `dynamodb-indexes`, `purpose-built-databases`; existing Aurora Serverless and cache sections; RDS/DynamoDB labs. |
| 3.4 Network performance | 5, 15, 23 | `load-balancers`, `route53-policies`; peering/TGW, hybrid VPN/DX and subnet diagrams; private endpoint guide entries. |
| 3.5 Ingestion/transformation | 24–25 | `migration-availability`, `streaming-service-names`; analytics diagram; DataSync/DMS/Transfer and specialized analytics entries. Legacy SQL analytics caveat added. |
| 4.1 Storage cost | 26, 28 | `s3-classes`, `ebs-types`; existing minimum retention, object granularity and provisioned performance sections. No universal cheapest-price guarantee. |
| 4.2 Compute cost | 26–27 | Existing purchasing/rightsizing sections; `scaling` and `compute-placement`; cost-web diagram and billing lab. |
| 4.3 Database cost | 26, 29 | Existing provisioned/serverless/cache sections; `dynamodb-indexes`, `purpose-built-databases`; reviewed monthly-test snapshot question. |
| 4.4 Network cost | 26, 30 | Existing charged-path walkthroughs; `load-balancers`; reviewed gateway endpoint/NAT questions and cost-web diagram. |

## Verification boundary

All 30 chapter structures inventoried. Detailed claims and every question require separate documented review; this table does not certify completeness. Official service-list coverage and teaching depth are tracked separately.
