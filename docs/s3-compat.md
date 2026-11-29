# S3 compatibility

Lode is tested against [ceph/s3-tests](https://github.com/ceph/s3-tests), the suite Ceph and
other S3 implementations use, at commit `5b3987116eca`. This page is generated from a full run
of `s3tests/functional/test_s3.py` by `make s3compat-report`; the passing cases are pinned in
`test/s3compat/tests.txt` and run on every pull request, so a regression fails CI.

**286 of 744 cases pass** (38%). 94 more are skipped by the suite itself (features it marks as optional or AWS-only).

Leaving out the areas Lode does not implement yet (listed below), **265 of 463 pass** (57%).

| Area | Pass | Fail | Pass rate |
|---|---:|---:|---:|
| Object Lock / retention | 0 | 39 | 0% |
| Server-side encryption | 3 | 55 | 5% |
| Bucket policy | 3 | 39 | 7% |
| ACLs and grants | 12 | 70 | 15% |
| Lifecycle | 15 | 21 | 42% |
| Versioning | 29 | 17 | 63% |
| Multipart upload | 30 | 28 | 52% |
| CORS | 0 | 12 | 0% |
| Tagging | 10 | 4 | 71% |
| POST object (browser forms) | 3 | 26 | 10% |
| Checksums and Content-MD5 | 2 | 1 | 67% |
| Conditional requests | 22 | 12 | 65% |
| Copy | 15 | 65 | 19% |
| Ranged reads | 6 | 3 | 67% |
| Listing | 77 | 14 | 85% |
| Logging and notifications | 0 | 19 | 0% |
| Bucket operations | 27 | 11 | 71% |
| Object operations | 31 | 20 | 61% |
| Other | 1 | 2 | 33% |

## Not supported in v0.1.0

These areas fail by design in this release; requests return `NotImplemented` or are ignored:

- Server-side encryption (SSE-S3, SSE-KMS, SSE-C). Use encrypted disks or client-side encryption.
- Bucket policies, Object Lock, CORS, website hosting, logging and notifications.
- ACLs beyond canned `private`: every authenticated key owns every bucket.
- POST object (browser form uploads).

## Every case by area

<details><summary><b>Object Lock / retention</b>: 0 pass, 39 fail</summary>

- ❌ `test_object_lock_changing_mode_from_compliance`
- ❌ `test_object_lock_changing_mode_from_governance_with_bypass`
- ❌ `test_object_lock_changing_mode_from_governance_without_bypass`
- ❌ `test_object_lock_delete_multipart_object_with_legal_hold_on`
- ❌ `test_object_lock_delete_multipart_object_with_retention`
- ❌ `test_object_lock_delete_object_with_legal_hold_off`
- ❌ `test_object_lock_delete_object_with_legal_hold_on`
- ❌ `test_object_lock_delete_object_with_retention`
- ❌ `test_object_lock_delete_object_with_retention_and_marker`
- ❌ `test_object_lock_get_legal_hold`
- ❌ `test_object_lock_get_legal_hold_invalid_bucket`
- ❌ `test_object_lock_get_obj_lock`
- ❌ `test_object_lock_get_obj_lock_invalid_bucket`
- ❌ `test_object_lock_get_obj_metadata`
- ❌ `test_object_lock_get_obj_retention`
- ❌ `test_object_lock_get_obj_retention_invalid_bucket`
- ❌ `test_object_lock_get_obj_retention_iso8601`
- ❌ `test_object_lock_multi_delete_object_with_retention`
- ❌ `test_object_lock_put_legal_hold`
- ❌ `test_object_lock_put_legal_hold_invalid_bucket`
- ❌ `test_object_lock_put_legal_hold_invalid_status`
- ❌ `test_object_lock_put_obj_lock`
- ❌ `test_object_lock_put_obj_lock_enable_after_create`
- ❌ `test_object_lock_put_obj_lock_invalid_bucket`
- ❌ `test_object_lock_put_obj_lock_invalid_days`
- ❌ `test_object_lock_put_obj_lock_invalid_mode`
- ❌ `test_object_lock_put_obj_lock_invalid_status`
- ❌ `test_object_lock_put_obj_lock_invalid_years`
- ❌ `test_object_lock_put_obj_lock_with_days_and_years`
- ❌ `test_object_lock_put_obj_retention`
- ❌ `test_object_lock_put_obj_retention_increase_period`
- ❌ `test_object_lock_put_obj_retention_invalid_bucket`
- ❌ `test_object_lock_put_obj_retention_invalid_mode`
- ❌ `test_object_lock_put_obj_retention_override_default_retention`
- ❌ `test_object_lock_put_obj_retention_shorten_period`
- ❌ `test_object_lock_put_obj_retention_shorten_period_bypass`
- ❌ `test_object_lock_put_obj_retention_versionid`
- ❌ `test_object_lock_suspend_versioning`
- ❌ `test_object_lock_uploading_obj`

</details>

<details><summary><b>Server-side encryption</b>: 3 pass, 55 fail</summary>

- ✅ `test_encryption_sse_c_no_key`
- ✅ `test_encryption_sse_c_no_md5`
- ✅ `test_sse_kms_no_key`
- ❌ `test_bucket_policy_put_obj_s3_incorrect_algo_sse_s3`
- ❌ `test_delete_bucket_encryption_kms`
- ❌ `test_delete_bucket_encryption_s3`
- ❌ `test_encrypted_transfer_13b`
- ❌ `test_encrypted_transfer_1MB`
- ❌ `test_encrypted_transfer_1b`
- ❌ `test_encrypted_transfer_1kb`
- ❌ `test_encryption_key_no_sse_c`
- ❌ `test_encryption_sse_c_deny_algo_with_bucket_policy`
- ❌ `test_encryption_sse_c_enforced_with_bucket_policy`
- ❌ `test_encryption_sse_c_invalid_md5`
- ❌ `test_encryption_sse_c_method_head`
- ❌ `test_encryption_sse_c_multipart_bad_download`
- ❌ `test_encryption_sse_c_multipart_invalid_chunks_1`
- ❌ `test_encryption_sse_c_multipart_invalid_chunks_2`
- ❌ `test_encryption_sse_c_multipart_upload`
- ❌ `test_encryption_sse_c_other_key`
- ❌ `test_encryption_sse_c_post_object_authenticated_request`
- ❌ `test_encryption_sse_c_present`
- ❌ `test_encryption_sse_c_unaligned_multipart_upload`
- ❌ `test_get_bucket_encryption_kms`
- ❌ `test_get_bucket_encryption_s3`
- ❌ `test_get_sse_c_encrypted_object_attributes`
- ❌ `test_multipart_sse_c_get_part`
- ❌ `test_non_multipart_sse_c_get_part`
- ❌ `test_put_bucket_encryption_kms`
- ❌ `test_put_bucket_encryption_s3`
- ❌ `test_sse_kms_default_post_object_authenticated_request`
- ❌ `test_sse_kms_default_upload_1b`
- ❌ `test_sse_kms_default_upload_1kb`
- ❌ `test_sse_kms_default_upload_1mb`
- ❌ `test_sse_kms_default_upload_8mb`
- ❌ `test_sse_kms_method_head`
- ❌ `test_sse_kms_multipart_invalid_chunks_1`
- ❌ `test_sse_kms_multipart_invalid_chunks_2`
- ❌ `test_sse_kms_multipart_upload`
- ❌ `test_sse_kms_not_declared`
- ❌ `test_sse_kms_post_object_authenticated_request`
- ❌ `test_sse_kms_present`
- ❌ `test_sse_kms_read_declare`
- ❌ `test_sse_kms_transfer_13b`
- ❌ `test_sse_kms_transfer_1MB`
- ❌ `test_sse_kms_transfer_1b`
- ❌ `test_sse_kms_transfer_1kb`
- ❌ `test_sse_s3_default_method_head`
- ❌ `test_sse_s3_default_multipart_upload`
- ❌ `test_sse_s3_default_post_object_authenticated_request`
- ❌ `test_sse_s3_default_upload_1b`
- ❌ `test_sse_s3_default_upload_1kb`
- ❌ `test_sse_s3_default_upload_1mb`
- ❌ `test_sse_s3_default_upload_8mb`
- ❌ `test_sse_s3_encrypted_upload_1b`
- ❌ `test_sse_s3_encrypted_upload_1kb`
- ❌ `test_sse_s3_encrypted_upload_1mb`
- ❌ `test_sse_s3_encrypted_upload_8mb`

</details>

<details><summary><b>Bucket policy</b>: 3 pass, 39 fail</summary>

- ✅ `test_post_object_expired_policy`
- ✅ `test_post_object_missing_policy_condition`
- ✅ `test_post_object_request_missing_policy_specified_field`
- ❌ `test_block_public_policy`
- ❌ `test_block_public_policy_with_principal`
- ❌ `test_bucket_policy`
- ❌ `test_bucket_policy_acl`
- ❌ `test_bucket_policy_allow_notprincipal`
- ❌ `test_bucket_policy_another_bucket`
- ❌ `test_bucket_policy_different_tenant`
- ❌ `test_bucket_policy_get_obj_acl_existing_tag`
- ❌ `test_bucket_policy_get_obj_existing_tag`
- ❌ `test_bucket_policy_get_obj_tagging_existing_tag`
- ❌ `test_bucket_policy_multipart`
- ❌ `test_bucket_policy_put_obj_acl`
- ❌ `test_bucket_policy_put_obj_copy_source`
- ❌ `test_bucket_policy_put_obj_copy_source_meta`
- ❌ `test_bucket_policy_put_obj_grant`
- ❌ `test_bucket_policy_put_obj_kms_noenc`
- ❌ `test_bucket_policy_put_obj_kms_s3`
- ❌ `test_bucket_policy_put_obj_request_obj_tag`
- ❌ `test_bucket_policy_put_obj_s3_kms`
- ❌ `test_bucket_policy_put_obj_s3_noenc`
- ❌ `test_bucket_policy_put_obj_tagging_existing_tag`
- ❌ `test_bucket_policy_set_condition_operator_end_with_IfExists`
- ❌ `test_bucket_policy_tenanted_bucket`
- ❌ `test_bucket_policy_upload_part_copy`
- ❌ `test_bucketv2_policy`
- ❌ `test_bucketv2_policy_acl`
- ❌ `test_bucketv2_policy_another_bucket`
- ❌ `test_get_authpublic_acl_bucket_policy_status`
- ❌ `test_get_bucket_policy_status`
- ❌ `test_get_nonpublicpolicy_acl_bucket_policy_status`
- ❌ `test_get_nonpublicpolicy_principal_bucket_policy_status`
- ❌ `test_get_public_acl_bucket_policy_status`
- ❌ `test_get_public_block_deny_bucket_policy`
- ❌ `test_get_publicpolicy_acl_bucket_policy_status`
- ❌ `test_head_object_404_with_policy_prefix`
- ❌ `test_multipart_upload_on_a_bucket_with_policy`
- ❌ `test_put_bucket_logging_policy_wildcard`
- ❌ `test_put_bucket_logging_policy_wildcard_objects`
- ❌ `test_set_get_del_bucket_policy`

</details>

<details><summary><b>ACLs and grants</b>: 12 pass, 70 fail</summary>

- ✅ `test_bucket_acl_canned_private_to_private`
- ✅ `test_bucket_acl_default`
- ✅ `test_bucket_listv2_fetchowner_defaultempty`
- ✅ `test_bucket_listv2_fetchowner_empty`
- ✅ `test_bucket_listv2_fetchowner_notempty`
- ✅ `test_object_acl`
- ✅ `test_object_acl_default`
- ✅ `test_object_copy_canned_acl`
- ✅ `test_object_presigned_put_object_with_acl`
- ✅ `test_object_presigned_put_object_with_acl_tenant`
- ✅ `test_object_put_acl_mtime`
- ✅ `test_post_object_invalid_access_key`
- ❌ `test_access_bucket_private_object_private`
- ❌ `test_access_bucket_private_object_publicread`
- ❌ `test_access_bucket_private_object_publicreadwrite`
- ❌ `test_access_bucket_private_objectv2_private`
- ❌ `test_access_bucket_private_objectv2_publicread`
- ❌ `test_access_bucket_private_objectv2_publicreadwrite`
- ❌ `test_access_bucket_publicread_object_private`
- ❌ `test_access_bucket_publicread_object_publicread`
- ❌ `test_access_bucket_publicread_object_publicreadwrite`
- ❌ `test_access_bucket_publicreadwrite_object_private`
- ❌ `test_access_bucket_publicreadwrite_object_publicread`
- ❌ `test_access_bucket_publicreadwrite_object_publicreadwrite`
- ❌ `test_block_public_object_canned_acls`
- ❌ `test_block_public_put_bucket_acls`
- ❌ `test_bucket_acl_canned`
- ❌ `test_bucket_acl_canned_authenticatedread`
- ❌ `test_bucket_acl_canned_during_create`
- ❌ `test_bucket_acl_canned_publicreadwrite`
- ❌ `test_bucket_acl_grant_email`
- ❌ `test_bucket_acl_grant_email_not_exist`
- ❌ `test_bucket_acl_grant_nonexist_user`
- ❌ `test_bucket_acl_grant_userid_fullcontrol`
- ❌ `test_bucket_acl_grant_userid_read`
- ❌ `test_bucket_acl_grant_userid_readacp`
- ❌ `test_bucket_acl_grant_userid_write`
- ❌ `test_bucket_acl_grant_userid_writeacp`
- ❌ `test_bucket_acl_revoke_all`
- ❌ `test_bucket_concurrent_set_canned_acl`
- ❌ `test_bucket_create_delete_bucket_ownership`
- ❌ `test_bucket_create_exists_nonowner`
- ❌ `test_bucket_header_acl_grants`
- ❌ `test_bucket_logging_bucket_acl_required`
- ❌ `test_bucket_logging_object_acl_required`
- ❌ `test_bucket_logging_owner`
- ❌ `test_bucket_recreate_new_acl`
- ❌ `test_bucket_recreate_overwrite_acl`
- ❌ `test_cors_presigned_put_object_tenant_with_acl`
- ❌ `test_cors_presigned_put_object_with_acl`
- ❌ `test_create_bucket_bucket_owner_enforced`
- ❌ `test_create_bucket_bucket_owner_preferred`
- ❌ `test_create_bucket_no_ownership_controls`
- ❌ `test_expected_bucket_owner`
- ❌ `test_get_tags_acl_public`
- ❌ `test_ignore_public_acls`
- ❌ `test_list_multipart_upload_owner`
- ❌ `test_object_acl_canned`
- ❌ `test_object_acl_canned_authenticatedread`
- ❌ `test_object_acl_canned_bucketownerfullcontrol`
- ❌ `test_object_acl_canned_bucketownerread`
- ❌ `test_object_acl_canned_during_create`
- ❌ `test_object_acl_canned_publicreadwrite`
- ❌ `test_object_acl_full_control_verify_attributes`
- ❌ `test_object_acl_full_control_verify_owner`
- ❌ `test_object_acl_read`
- ❌ `test_object_acl_readacp`
- ❌ `test_object_acl_write`
- ❌ `test_object_acl_writeacp`
- ❌ `test_object_header_acl_grants`
- ❌ `test_object_raw_authenticated_bucket_acl`
- ❌ `test_object_raw_authenticated_object_acl`
- ❌ `test_object_raw_get_bucket_acl`
- ❌ `test_object_raw_get_object_acl`
- ❌ `test_post_object_authenticated_request_bad_access_key`
- ❌ `test_put_bucket_acl_grant_group_read`
- ❌ `test_put_bucket_ownership_bucket_owner_enforced`
- ❌ `test_put_bucket_ownership_bucket_owner_preferred`
- ❌ `test_put_bucket_ownership_object_writer`
- ❌ `test_put_tags_acl_public`
- ❌ `test_versioned_object_acl`
- ❌ `test_versioned_object_acl_no_version_specified`

</details>

<details><summary><b>Lifecycle</b>: 15 pass, 21 fail</summary>

- ✅ `test_lifecycle_delete`
- ✅ `test_lifecycle_expiration_days0`
- ✅ `test_lifecycle_expiration_header_and_tags_head`
- ✅ `test_lifecycle_expiration_versioning_enabled`
- ✅ `test_lifecycle_id_too_long`
- ✅ `test_lifecycle_invalid_status`
- ✅ `test_lifecycle_same_id`
- ✅ `test_lifecycle_set`
- ✅ `test_lifecycle_set_date`
- ✅ `test_lifecycle_set_deletemarker`
- ✅ `test_lifecycle_set_empty_filter`
- ✅ `test_lifecycle_set_filter`
- ✅ `test_lifecycle_set_invalid_date`
- ✅ `test_lifecycle_set_multipart`
- ✅ `test_lifecycle_set_noncurrent`
- ❌ `test_delete_marker_expiration`
- ❌ `test_lifecycle_deletemarker_expiration`
- ❌ `test_lifecycle_deletemarker_expiration_with_days_tag`
- ❌ `test_lifecycle_expiration`
- ❌ `test_lifecycle_expiration_date`
- ❌ `test_lifecycle_expiration_header_head`
- ❌ `test_lifecycle_expiration_header_put`
- ❌ `test_lifecycle_expiration_header_tags_head`
- ❌ `test_lifecycle_expiration_newer_noncurrent`
- ❌ `test_lifecycle_expiration_noncur_tags1`
- ❌ `test_lifecycle_expiration_size_gt`
- ❌ `test_lifecycle_expiration_size_lt`
- ❌ `test_lifecycle_expiration_tags1`
- ❌ `test_lifecycle_expiration_tags2`
- ❌ `test_lifecycle_expiration_versioned_tags2`
- ❌ `test_lifecycle_get`
- ❌ `test_lifecycle_get_no_id`
- ❌ `test_lifecycle_multipart_expiration`
- ❌ `test_lifecycle_noncur_expiration`
- ❌ `test_lifecycle_transition_set_invalid_date`
- ❌ `test_lifecyclev2_expiration`

</details>

<details><summary><b>Versioning</b>: 29 pass, 17 fail</summary>

- ✅ `test_bucket_list_return_data_versioning`
- ✅ `test_delete_marker_suspended`
- ✅ `test_delete_marker_versioned`
- ✅ `test_multipart_copy_versioned`
- ✅ `test_object_copy_versioned_bucket`
- ✅ `test_object_copy_versioned_url_encoding`
- ✅ `test_object_copy_versioning_multipart_upload`
- ✅ `test_versioned_concurrent_object_create_and_remove`
- ✅ `test_versioned_concurrent_object_create_concurrent_remove`
- ✅ `test_versioning_bucket_atomic_upload_return_version_id`
- ✅ `test_versioning_bucket_create_suspend`
- ✅ `test_versioning_bucket_multipart_upload_return_version_id`
- ✅ `test_versioning_concurrent_multi_object_delete`
- ✅ `test_versioning_copy_obj_version`
- ✅ `test_versioning_multi_object_delete`
- ✅ `test_versioning_multi_object_delete_with_marker`
- ✅ `test_versioning_multi_object_delete_with_marker_create`
- ✅ `test_versioning_obj_create_overwrite_multipart`
- ✅ `test_versioning_obj_create_read_remove`
- ✅ `test_versioning_obj_create_read_remove_head`
- ✅ `test_versioning_obj_create_versions_remove_all`
- ✅ `test_versioning_obj_create_versions_remove_special_names`
- ✅ `test_versioning_obj_list_marker`
- ✅ `test_versioning_obj_plain_null_version_overwrite`
- ✅ `test_versioning_obj_plain_null_version_overwrite_suspended`
- ✅ `test_versioning_obj_plain_null_version_removal`
- ✅ `test_versioning_obj_suspend_versions`
- ✅ `test_versioning_obj_suspended_copy`
- ✅ `test_versioning_stack_delete_merkers`
- ❌ `test_bucket_logging_copy_objects_bucket_versioned`
- ❌ `test_bucket_logging_copy_objects_versioned`
- ❌ `test_bucket_logging_delete_objects_versioned`
- ❌ `test_bucket_logging_get_objects_versioned`
- ❌ `test_bucket_logging_head_objects_versioned`
- ❌ `test_bucket_logging_mpu_copy_versioned`
- ❌ `test_bucket_logging_mpu_versioned_s`
- ❌ `test_bucket_logging_multi_delete_versioned`
- ❌ `test_bucket_logging_put_objects_versioned`
- ❌ `test_delete_marker_nonversioned`
- ❌ `test_delete_object_version_if_match`
- ❌ `test_delete_object_version_if_match_last_modified_time`
- ❌ `test_delete_object_version_if_match_size`
- ❌ `test_delete_objects_version_if_match`
- ❌ `test_delete_objects_version_if_match_last_modified_time`
- ❌ `test_delete_objects_version_if_match_size`
- ❌ `test_get_versioned_object_attributes`

</details>

<details><summary><b>Multipart upload</b>: 30 pass, 28 fail</summary>

- ✅ `test_abort_multipart_upload`
- ✅ `test_abort_multipart_upload_not_found`
- ✅ `test_atomic_multipart_upload_write`
- ✅ `test_copy_part_enc`
- ✅ `test_list_multipart_upload`
- ✅ `test_multipart_copy_improper_range`
- ✅ `test_multipart_copy_invalid_range`
- ✅ `test_multipart_copy_multiple_sizes`
- ✅ `test_multipart_copy_small`
- ✅ `test_multipart_copy_special_names`
- ✅ `test_multipart_copy_without_range`
- ✅ `test_multipart_get_part`
- ✅ `test_multipart_put_current_object_if_match`
- ✅ `test_multipart_put_current_object_if_none_match`
- ✅ `test_multipart_put_object_if_match`
- ✅ `test_multipart_single_get_part`
- ✅ `test_multipart_upload`
- ✅ `test_multipart_upload_complete_without_create`
- ✅ `test_multipart_upload_contents`
- ✅ `test_multipart_upload_empty`
- ✅ `test_multipart_upload_incorrect_etag`
- ✅ `test_multipart_upload_missing_part`
- ✅ `test_multipart_upload_multiple_sizes`
- ✅ `test_multipart_upload_overwrite_existing_object`
- ✅ `test_multipart_upload_resend_part`
- ✅ `test_multipart_upload_size_too_small`
- ✅ `test_multipart_upload_small`
- ✅ `test_non_multipart_get_part`
- ✅ `test_set_multipart_tagging`
- ✅ `test_upload_part_copy_percent_encoded_key`
- ❌ `test_bucket_logging_partitioned_key`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_copy_part_enc`
- ❌ `test_get_multipart_checksum_object_attributes`
- ❌ `test_get_multipart_object_attributes`
- ❌ `test_get_paginated_multipart_object_attributes`
- ❌ `test_get_single_multipart_object_attributes`
- ❌ `test_multipart_checksum_sha256`
- ❌ `test_multipart_resend_first_finishes_last`
- ❌ `test_multipart_reupload_checksum_and_etag`
- ❌ `test_multipart_use_cksum_helper_crc32`
- ❌ `test_multipart_use_cksum_helper_crc32c`
- ❌ `test_multipart_use_cksum_helper_crc64nvme`
- ❌ `test_multipart_use_cksum_helper_sha1`
- ❌ `test_multipart_use_cksum_helper_sha256`

</details>

<details><summary><b>CORS</b>: 0 pass, 12 fail</summary>

- ❌ `test_cors_header_option`
- ❌ `test_cors_origin_response`
- ❌ `test_cors_origin_wildcard`
- ❌ `test_cors_presigned_get_object`
- ❌ `test_cors_presigned_get_object_tenant`
- ❌ `test_cors_presigned_get_object_tenant_v2`
- ❌ `test_cors_presigned_get_object_v2`
- ❌ `test_cors_presigned_put_object`
- ❌ `test_cors_presigned_put_object_tenant`
- ❌ `test_cors_presigned_put_object_tenant_v2`
- ❌ `test_cors_presigned_put_object_v2`
- ❌ `test_set_cors`

</details>

<details><summary><b>Tagging</b>: 10 pass, 4 fail</summary>

- ✅ `test_get_obj_head_tagging`
- ✅ `test_get_obj_tagging`
- ✅ `test_put_delete_tags`
- ✅ `test_put_excess_key_tags`
- ✅ `test_put_excess_val_tags`
- ✅ `test_put_max_kvsize_tags`
- ✅ `test_put_max_tags`
- ✅ `test_put_modify_tags`
- ✅ `test_put_obj_with_tags`
- ✅ `test_set_bucket_tagging`
- ❌ `test_delete_tags_obj_public`
- ❌ `test_post_object_tags_anonymous_request`
- ❌ `test_post_object_tags_authenticated_request`
- ❌ `test_put_excess_tags`

</details>

<details><summary><b>POST object (browser forms)</b>: 3 pass, 26 fail</summary>

- ✅ `test_post_object_invalid_request_field_value`
- ✅ `test_post_object_invalid_signature`
- ✅ `test_post_object_wrong_bucket`
- ❌ `test_post_object_anonymous_request`
- ❌ `test_post_object_authenticated_no_content_type`
- ❌ `test_post_object_authenticated_request`
- ❌ `test_post_object_case_insensitive_condition_fields`
- ❌ `test_post_object_condition_is_case_sensitive`
- ❌ `test_post_object_empty_conditions`
- ❌ `test_post_object_escaped_field_values`
- ❌ `test_post_object_expires_is_case_sensitive`
- ❌ `test_post_object_ignored_header`
- ❌ `test_post_object_invalid_content_length_argument`
- ❌ `test_post_object_invalid_date_format`
- ❌ `test_post_object_missing_conditions_list`
- ❌ `test_post_object_missing_content_length_argument`
- ❌ `test_post_object_missing_expires_condition`
- ❌ `test_post_object_missing_signature`
- ❌ `test_post_object_no_key_specified`
- ❌ `test_post_object_set_invalid_success_code`
- ❌ `test_post_object_set_key_from_filename`
- ❌ `test_post_object_set_success_code`
- ❌ `test_post_object_success_redirect_action`
- ❌ `test_post_object_upload_checksum`
- ❌ `test_post_object_upload_larger_than_chunk`
- ❌ `test_post_object_upload_size_below_minimum`
- ❌ `test_post_object_upload_size_limit_exceeded`
- ❌ `test_post_object_upload_size_rgw_chunk_size_bug`
- ❌ `test_post_object_user_specified_header`

</details>

<details><summary><b>Checksums and Content-MD5</b>: 2 pass, 1 fail</summary>

- ✅ `test_object_checksum_crc64nvme`
- ✅ `test_object_checksum_sha256`
- ❌ `test_get_checksum_object_attributes`

</details>

<details><summary><b>Conditional requests</b>: 22 pass, 12 fail</summary>

- ✅ `test_atomic_conditional_write_1mb`
- ✅ `test_atomic_dual_conditional_write_1mb`
- ✅ `test_copy_object_ifmatch_failed`
- ✅ `test_copy_object_ifmatch_good`
- ✅ `test_copy_object_ifnonematch_failed`
- ✅ `test_copy_object_ifnonematch_good`
- ✅ `test_get_object_ifmatch_failed`
- ✅ `test_get_object_ifmatch_good`
- ✅ `test_get_object_ifmodifiedsince_failed`
- ✅ `test_get_object_ifmodifiedsince_good`
- ✅ `test_get_object_ifnonematch_failed`
- ✅ `test_get_object_ifnonematch_good`
- ✅ `test_get_object_ifunmodifiedsince_failed`
- ✅ `test_get_object_ifunmodifiedsince_good`
- ✅ `test_put_current_object_if_match`
- ✅ `test_put_current_object_if_none_match`
- ✅ `test_put_object_current_if_match`
- ✅ `test_put_object_if_match`
- ✅ `test_put_object_ifmatch_failed`
- ✅ `test_put_object_ifmatch_good`
- ✅ `test_put_object_ifmatch_nonexisted_failed`
- ✅ `test_put_object_ifmatch_overwrite_existed_good`
- ❌ `test_delete_object_current_if_match`
- ❌ `test_delete_object_current_if_match_last_modified_time`
- ❌ `test_delete_object_current_if_match_size`
- ❌ `test_delete_object_if_match`
- ❌ `test_delete_object_if_match_last_modified_time`
- ❌ `test_delete_object_if_match_size`
- ❌ `test_delete_objects_current_if_match`
- ❌ `test_delete_objects_current_if_match_last_modified_time`
- ❌ `test_delete_objects_current_if_match_size`
- ❌ `test_delete_objects_if_match`
- ❌ `test_delete_objects_if_match_last_modified_time`
- ❌ `test_delete_objects_if_match_size`

</details>

<details><summary><b>Copy</b>: 15 pass, 65 fail</summary>

- ✅ `test_copy_enc`
- ✅ `test_copy_enc`
- ✅ `test_copy_enc`
- ✅ `test_copy_enc`
- ✅ `test_object_copy_16m`
- ✅ `test_object_copy_bucket_not_found`
- ✅ `test_object_copy_diff_bucket`
- ✅ `test_object_copy_key_not_found`
- ✅ `test_object_copy_replacing_metadata`
- ✅ `test_object_copy_retaining_metadata`
- ✅ `test_object_copy_same_bucket`
- ✅ `test_object_copy_to_itself`
- ✅ `test_object_copy_to_itself_with_metadata`
- ✅ `test_object_copy_verify_contenttype`
- ✅ `test_object_copy_zero_size`
- ❌ `test_bucket_logging_copy_objects`
- ❌ `test_bucket_logging_copy_objects_bucket`
- ❌ `test_bucket_logging_mpu_copy`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_copy_enc`
- ❌ `test_object_copy_not_owned_bucket`
- ❌ `test_object_copy_not_owned_object_bucket`

</details>

<details><summary><b>Ranged reads</b>: 6 pass, 3 fail</summary>

- ✅ `test_ranged_big_request_response_code`
- ✅ `test_ranged_request_empty_object`
- ✅ `test_ranged_request_invalid_range`
- ✅ `test_ranged_request_response_code`
- ✅ `test_ranged_request_return_trailing_bytes_response_code`
- ✅ `test_ranged_request_skip_leading_bytes_response_code`
- ❌ `test_object_raw_get_x_amz_expires_out_max_range`
- ❌ `test_object_raw_get_x_amz_expires_out_positive_range`
- ❌ `test_object_raw_get_x_amz_expires_out_range_zero`

</details>

<details><summary><b>Listing</b>: 77 pass, 14 fail</summary>

- ✅ `test_basic_key_count`
- ✅ `test_bucket_list_delimiter_alt`
- ✅ `test_bucket_list_delimiter_basic`
- ✅ `test_bucket_list_delimiter_dot`
- ✅ `test_bucket_list_delimiter_empty`
- ✅ `test_bucket_list_delimiter_none`
- ✅ `test_bucket_list_delimiter_not_exist`
- ✅ `test_bucket_list_delimiter_not_skip_special`
- ✅ `test_bucket_list_delimiter_percentage`
- ✅ `test_bucket_list_delimiter_prefix`
- ✅ `test_bucket_list_delimiter_prefix_ends_with_delimiter`
- ✅ `test_bucket_list_delimiter_prefix_underscore`
- ✅ `test_bucket_list_delimiter_unreadable`
- ✅ `test_bucket_list_delimiter_whitespace`
- ✅ `test_bucket_list_distinct`
- ✅ `test_bucket_list_empty`
- ✅ `test_bucket_list_encoding_basic`
- ✅ `test_bucket_list_long_name`
- ✅ `test_bucket_list_many`
- ✅ `test_bucket_list_marker_after_list`
- ✅ `test_bucket_list_marker_empty`
- ✅ `test_bucket_list_marker_none`
- ✅ `test_bucket_list_marker_not_in_list`
- ✅ `test_bucket_list_marker_unreadable`
- ✅ `test_bucket_list_maxkeys_invalid`
- ✅ `test_bucket_list_maxkeys_none`
- ✅ `test_bucket_list_maxkeys_one`
- ✅ `test_bucket_list_objects_anonymous_fail`
- ✅ `test_bucket_list_prefix_alt`
- ✅ `test_bucket_list_prefix_basic`
- ✅ `test_bucket_list_prefix_delimiter_alt`
- ✅ `test_bucket_list_prefix_delimiter_basic`
- ✅ `test_bucket_list_prefix_delimiter_delimiter_not_exist`
- ✅ `test_bucket_list_prefix_delimiter_prefix_delimiter_not_exist`
- ✅ `test_bucket_list_prefix_delimiter_prefix_not_exist`
- ✅ `test_bucket_list_prefix_empty`
- ✅ `test_bucket_list_prefix_none`
- ✅ `test_bucket_list_prefix_not_exist`
- ✅ `test_bucket_list_return_data`
- ✅ `test_bucket_list_special_prefix`
- ✅ `test_bucket_listv2_both_continuationtoken_startafter`
- ✅ `test_bucket_listv2_continuationtoken`
- ✅ `test_bucket_listv2_delimiter_alt`
- ✅ `test_bucket_listv2_delimiter_basic`
- ✅ `test_bucket_listv2_delimiter_dot`
- ✅ `test_bucket_listv2_delimiter_empty`
- ✅ `test_bucket_listv2_delimiter_none`
- ✅ `test_bucket_listv2_delimiter_not_exist`
- ✅ `test_bucket_listv2_delimiter_percentage`
- ✅ `test_bucket_listv2_delimiter_prefix`
- ✅ `test_bucket_listv2_delimiter_prefix_ends_with_delimiter`
- ✅ `test_bucket_listv2_delimiter_prefix_underscore`
- ✅ `test_bucket_listv2_delimiter_unreadable`
- ✅ `test_bucket_listv2_delimiter_whitespace`
- ✅ `test_bucket_listv2_encoding_basic`
- ✅ `test_bucket_listv2_many`
- ✅ `test_bucket_listv2_maxkeys_none`
- ✅ `test_bucket_listv2_maxkeys_one`
- ✅ `test_bucket_listv2_objects_anonymous_fail`
- ✅ `test_bucket_listv2_prefix_alt`
- ✅ `test_bucket_listv2_prefix_basic`
- ✅ `test_bucket_listv2_prefix_delimiter_alt`
- ✅ `test_bucket_listv2_prefix_delimiter_basic`
- ✅ `test_bucket_listv2_prefix_delimiter_delimiter_not_exist`
- ✅ `test_bucket_listv2_prefix_delimiter_prefix_delimiter_not_exist`
- ✅ `test_bucket_listv2_prefix_delimiter_prefix_not_exist`
- ✅ `test_bucket_listv2_prefix_empty`
- ✅ `test_bucket_listv2_prefix_none`
- ✅ `test_bucket_listv2_prefix_not_exist`
- ✅ `test_bucket_listv2_prefix_unreadable`
- ✅ `test_bucket_listv2_startafter_after_list`
- ✅ `test_bucket_listv2_startafter_not_in_list`
- ✅ `test_bucket_listv2_startafter_unreadable`
- ✅ `test_buckets_create_then_list`
- ✅ `test_buckets_list_ctime`
- ✅ `test_list_buckets_bad_auth`
- ✅ `test_list_buckets_invalid_auth`
- ❌ `test_bucket_list_maxkeys_zero`
- ❌ `test_bucket_list_objects_anonymous`
- ❌ `test_bucket_list_prefix_unreadable`
- ❌ `test_bucket_list_unordered`
- ❌ `test_bucket_listv2_continuationtoken_empty`
- ❌ `test_bucket_listv2_maxkeys_zero`
- ❌ `test_bucket_listv2_objects_anonymous`
- ❌ `test_bucket_listv2_unordered`
- ❌ `test_bucket_logging_multiple_prefixes`
- ❌ `test_bucket_logging_single_prefix`
- ❌ `test_list_buckets_anonymous`
- ❌ `test_list_buckets_paginated`
- ❌ `test_object_content_encoding_aws_chunked`
- ❌ `test_object_write_with_chunked_transfer_encoding`

</details>

<details><summary><b>Logging and notifications</b>: 0 pass, 19 fail</summary>

- ❌ `test_bucket_logging_bucket_auth_type`
- ❌ `test_bucket_logging_delete_objects`
- ❌ `test_bucket_logging_get_objects`
- ❌ `test_bucket_logging_head_objects`
- ❌ `test_bucket_logging_mpu_s`
- ❌ `test_bucket_logging_mtime`
- ❌ `test_bucket_logging_multi_delete`
- ❌ `test_bucket_logging_permission_change_s`
- ❌ `test_bucket_logging_put_concurrency`
- ❌ `test_bucket_logging_put_objects`
- ❌ `test_bucket_logging_request_id`
- ❌ `test_bucket_logging_requester_assumed_role`
- ❌ `test_bucket_logging_simple_key`
- ❌ `test_put_bucket_logging`
- ❌ `test_put_bucket_logging_account_s`
- ❌ `test_put_bucket_logging_errors`
- ❌ `test_put_bucket_logging_permissions`
- ❌ `test_put_bucket_logging_tenant_s`
- ❌ `test_rm_bucket_logging`

</details>

<details><summary><b>Bucket operations</b>: 27 pass, 11 fail</summary>

- ✅ `test_atomic_write_bucket_gone`
- ✅ `test_bucket_create_delete`
- ✅ `test_bucket_create_exists`
- ✅ `test_bucket_create_naming_bad_short_one`
- ✅ `test_bucket_create_naming_bad_short_two`
- ✅ `test_bucket_create_naming_bad_starts_nonalpha`
- ✅ `test_bucket_create_naming_dns_dash_at_end`
- ✅ `test_bucket_create_naming_dns_dot_dot`
- ✅ `test_bucket_create_naming_dns_long`
- ✅ `test_bucket_create_naming_dns_underscore`
- ✅ `test_bucket_create_naming_good_contains_hyphen`
- ✅ `test_bucket_create_naming_good_contains_period`
- ✅ `test_bucket_create_naming_good_long_60`
- ✅ `test_bucket_create_naming_good_long_61`
- ✅ `test_bucket_create_naming_good_long_62`
- ✅ `test_bucket_create_naming_good_long_63`
- ✅ `test_bucket_create_naming_good_starts_alpha`
- ✅ `test_bucket_create_naming_good_starts_digit`
- ✅ `test_bucket_create_special_key_names`
- ✅ `test_bucket_delete_nonempty`
- ✅ `test_bucket_delete_notexist`
- ✅ `test_bucket_head`
- ✅ `test_bucket_head_notexist`
- ✅ `test_bucket_notexist`
- ✅ `test_bucket_recreate_not_overriding`
- ✅ `test_bucketv2_notexist`
- ✅ `test_object_write_to_nonexist_bucket`
- ❌ `test_block_public_restrict_public_buckets`
- ❌ `test_bucket_create_naming_bad_ip`
- ❌ `test_bucket_create_naming_dns_dash_dot`
- ❌ `test_bucket_create_naming_dns_dot_dash`
- ❌ `test_bucket_get_location`
- ❌ `test_bucket_head_extended`
- ❌ `test_create_bucket_object_writer`
- ❌ `test_head_bucket_usage`
- ❌ `test_object_delete_key_bucket_gone`
- ❌ `test_object_raw_authenticated_bucket_gone`
- ❌ `test_object_raw_get_bucket_gone`

</details>

<details><summary><b>Object operations</b>: 31 pass, 20 fail</summary>

- ✅ `test_atomic_dual_write_1mb`
- ✅ `test_atomic_dual_write_4mb`
- ✅ `test_atomic_dual_write_8mb`
- ✅ `test_atomic_read_1mb`
- ✅ `test_atomic_read_4mb`
- ✅ `test_atomic_read_8mb`
- ✅ `test_atomic_write_1mb`
- ✅ `test_atomic_write_4mb`
- ✅ `test_atomic_write_8mb`
- ✅ `test_multi_object_delete`
- ✅ `test_multi_object_delete_key_limit`
- ✅ `test_multi_objectv2_delete`
- ✅ `test_multi_objectv2_delete_key_limit`
- ✅ `test_object_anon_put`
- ✅ `test_object_head_zero_bytes`
- ✅ `test_object_metadata_replaced_on_put`
- ✅ `test_object_put_authenticated`
- ✅ `test_object_read_not_exist`
- ✅ `test_object_requestid_matches_header_on_error`
- ✅ `test_object_set_get_metadata_none_to_empty`
- ✅ `test_object_set_get_metadata_none_to_good`
- ✅ `test_object_set_get_metadata_overwrite_to_empty`
- ✅ `test_object_write_cache_control`
- ✅ `test_object_write_check_etag`
- ✅ `test_object_write_expires`
- ✅ `test_object_write_file`
- ✅ `test_object_write_read_update_read_delete`
- ✅ `test_put_object_ifnonmatch_failed`
- ✅ `test_put_object_ifnonmatch_good`
- ✅ `test_put_object_ifnonmatch_nonexisted_good`
- ✅ `test_put_object_ifnonmatch_overwrite_existed_failed`
- ❌ `test_get_object_attributes`
- ❌ `test_get_object_torrent`
- ❌ `test_get_undefined_public_block`
- ❌ `test_object_anon_put_write_access`
- ❌ `test_object_raw_authenticated`
- ❌ `test_object_raw_authenticated_object_gone`
- ❌ `test_object_raw_get`
- ❌ `test_object_raw_get_object_gone`
- ❌ `test_object_raw_get_x_amz_expires_not_expired`
- ❌ `test_object_raw_get_x_amz_expires_not_expired_tenant`
- ❌ `test_object_raw_put_authenticated_expired`
- ❌ `test_object_raw_response_headers`
- ❌ `test_object_read_unreadable`
- ❌ `test_object_set_get_unicode_metadata`
- ❌ `test_put_get_delete_public_block`
- ❌ `test_put_obj_enc_conflict_bad_enc_kms`
- ❌ `test_put_obj_enc_conflict_c_kms`
- ❌ `test_put_obj_enc_conflict_c_s3`
- ❌ `test_put_obj_enc_conflict_s3_kms`
- ❌ `test_put_public_block`

</details>

<details><summary><b>Other</b>: 1 pass, 2 fail</summary>

- ✅ `test_100_continue_error_retry`
- ❌ `test_100_continue`
- ❌ `test_account_usage`

</details>

