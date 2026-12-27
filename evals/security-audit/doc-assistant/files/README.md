# DocChat

Customers upload documents and ask questions about them. Answers come from an LLM that can
also email a summary to a colleague. Each company (tenant) should only see its own documents.

Uploads are backed up nightly to the `docchat-backups` bucket. Bucket access is managed in the
cloud console.
