// Primary objectives manually classified from the scenarios, not keyword counts.
// Domain review is separate from validation of answer keys and distractors.
import { awsReviewedAnswers } from './awsReviewedAnswers.js';
const groups = {
  security: [3,4,11,13,15,17,19,26,27,28,31,34,35,36,37,44,46,50,53,55,56,60,61,62,73,74],
  resilience: [5,7,8,10,18,25,45,47,48,52,54,67,68,69,70,71,75],
  performance: [1,2,6,12,14,16,20,21,29,33,38,39,40,41,43,51,57,58,59,64,65,107,113,267,292,302,320,331,501,604,659],
  cost: [9,22,23,24,30,32,42,49,63,66,72,215,398,435,583],
};
export const awsReviewedDomains = Object.fromEntries(Object.entries(groups).flatMap(([domain,numbers]) => numbers.map(number => [`aws-saa-c03-${number}`, domain])));
const topicGroups = {
  s3:[1,22,23,32,44,49,53,63,66], athena:[2], organizations:[3], privatelink:[4,42,72], efs:[5,48,52], snow:[6], sns:[7,45], 'ec2-auto-scaling':[8], 'storage-gateway':[9], sqs:[10,18,25,67,75], secrets:[11,13,61], cloudfront:[12,38], aurora:[14,69], 'network-firewall':[15], quick:[16], iam:[17,73,74], elb:[19,60,70], ebs:[20], 'api-gateway':[21,56], 'cost-explorer':[24], config:[26,31], cloudwatch:[27], 'identity-center':[28], 'global-accelerator':[29], rds:[30,39], kinesis:[33,40,59], cloudtrail:[34], shield:[35], kms:[36], 'systems-manager':[37,50], appflow:[41], 'direct-connect':[43,68], macie:[46], ec2:[47], lambda:[51], fsx:[54,64], vpc:[55], rekognition:[57], fargate:[58], acm:[62], textract:[65], dynamodb:[71],
};
export const awsReviewedServices = Object.fromEntries(Object.entries(topicGroups).flatMap(([service,numbers])=>numbers.map(number=>[`aws-saa-c03-${number}`,service])));
export const awsQuestionIssues = {
  ...Object.fromEntries([113,215,331,398,435,583,604,659].map(number => [number, [
    'The supplied key requires ordering Snow devices without establishing existing-customer eligibility. Snowball Edge has been unavailable to new customers since 2025-11-07; reassess the migration options and delivery timeline before using this answer.',
    'https://aws.amazon.com/blogs/storage/aws-snow-device-updates/',
  ]])),
  ...Object.fromEntries([107,267,292,320,501].map(number => [number, [
    'The answer uses the legacy Kinesis Data Analytics name without identifying the engine. SQL applications were discontinued on 2026-01-27; distinguish the current Amazon Managed Service for Apache Flink design and specify durable input/output and query access.',
    'https://docs.aws.amazon.com/kinesisanalytics/latest/dev/what-is.html',
  ]])),
  302: ['The key selects Elastic Transcoder, which was discontinued on 2025-11-13. Revise the transcoding option to a supported service such as AWS Elemental MediaConvert, while preserving CloudFront delivery.', 'https://aws.amazon.com/elastictranscoder/details/'],
  19: ['GWLB requires the appliance to support GENEVE on UDP 6081. An ordinary IP interface, as stated in the source, does not establish compatibility.', 'https://docs.aws.amazon.com/elasticloadbalancing/latest/gateway/introduction.html'],
  27: ['CloudWatch dashboard sharing also grants account-wide GetMetricData and DescribeTags access. The source must disclose that permission scope before calling sharing least privilege.', 'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/cloudwatch-dashboard-sharing.html'],
  50: ['On Linux, Patch Manager can patch applications from configured repositories. Specify whether the third-party package is outside supported repository patching before treating Run Command as the only correct choice.', 'https://docs.aws.amazon.com/systems-manager/latest/userguide/patch-manager.html'],
  52: ['The source requires individual output files of hundreds of terabytes, exceeding the EFS single-file limit of 52,673,613,135,872 bytes. Aggregate filesystem capacity is not the single-file limit.', 'https://docs.aws.amazon.com/efs/latest/ug/limits.html'],
  6: ['Legacy Snowball answer is not available to new customers.', 'https://aws.amazon.com/blogs/storage/aws-snow-device-updates/'],
  9: ['Archive transition removes immediate cloud access; gateway cache misses need explicit restore handling. The stated low-latency requirement needs qualification.', 'https://docs.aws.amazon.com/filegateway/latest/files3/storage-classes.html'],
  13: ['Replica secrets do not rotate independently; the question must specify the primary secret and how regional databases share credentials.', 'https://docs.aws.amazon.com/secretsmanager/latest/userguide/replicate-secrets.html'],
  24: ['Cost Explorer explains the cost increase, but cannot establish who changed instance types; CloudTrail is needed for that part of root-cause analysis.', 'https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-user-guide.html'],
  28: ['AWS SSO is now IAM Identity Center; directory setup and trust prerequisites need explicit qualification.', 'https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html'],
  46: ['The chosen response notifies administrators for manual removal; it does not satisfy the explicit automated-remediation requirement.', 'https://docs.aws.amazon.com/macie/latest/user/findings-publish-eventbridge.html'],
  47: ['A capacity reservation is zonal. Three AZs require separate reservations, not one reservation spanning three AZs.', 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-capacity-reservations.html'],
  49: ['Legacy Glacier Select / archived query workflow needs revision; do not promise direct Athena queries against un-restored archived objects.', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/glacier-storage-classes.html'],
  64: ['FSx File Gateway is closed to new customers; retain as legacy practice with an availability warning.', 'https://docs.aws.amazon.com/filegateway/latest/filefsxw/DocumentHistory.html'],
  66: ['Compare Glacier Instant Retrieval with Standard-IA under current access frequency and pricing; the old options do not include the full modern choice set.', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/glacier-storage-classes.html'],
  67: ['A longer visibility timeout can reduce concurrent redelivery but does not guarantee exactly-once processing. The database write must be idempotent.', 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html'],
  69: ['Aurora storage is already replicated across AZs; compute placement, failover replicas and the need for RDS Proxy must be distinguished.', 'https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/Concepts.AuroraHighAvailability.html'],
  70: ['NLB supports HTTP/HTTPS health checks. Replacing the load balancer is not inherently required to detect HTTP health failures.', 'https://docs.aws.amazon.com/elasticloadbalancing/latest/network/target-group-health-checks.html'],
};

export function questionReview(question) {
  const issue = awsQuestionIssues[question.number];
  const review = awsReviewedAnswers[question.number];
  const answerReviewed = Boolean(question.original || review && Array.isArray(question.answers)
    && question.answers.length === review.reviewedKey.length
    && review.reviewedKey.every(answer => question.answers.includes(answer))
    && review.optionRationales.length === question.choices.length);
  return {
    domain: question.examDomain || awsReviewedDomains[question.id] || null,
    status: issue ? 'revision-needed' : question.original ? 'original-reviewed' : answerReviewed ? 'answer-reviewed' : 'answer-review-pending',
    answerReviewed,
    domainReviewed: Boolean(question.original || awsReviewedDomains[question.id]),
    issue: issue?.[0], reference: issue?.[1],
  };
}
