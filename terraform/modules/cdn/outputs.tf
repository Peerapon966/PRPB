output "app_domain_name" {
  description = "Application domain name"
  value       = var.hosted_zone_name != null ? local.app_domain_name : aws_cloudfront_distribution.s3_distribution.domain_name
}

output "distribution_id" {
  description = "CloudFront distribution ID"
  value       = aws_cloudfront_distribution.s3_distribution.id
}
