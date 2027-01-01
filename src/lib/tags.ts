export const ALLOWED_TAGS = [
  "AWS",
  "CDK",
  "CloudFront",
  "S3",
  "VPC",
] as const;

export type BlogTag = (typeof ALLOWED_TAGS)[number];
