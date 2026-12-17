# Reporting security issues

Please use GitHub private vulnerability reporting if the repository owner has enabled it. Otherwise, request a private contact channel in an issue without sharing sensitive details. Avoid posting private slides, passwords, credentials or personal data.

The editor imports validated JSON and treats slide text as plain text. Exported HTML contains JavaScript. Treat HTML from someone else as executable content. For editable files from other authors, prefer JSON imported through a trusted copy of the editor.

Only the latest 0.6.x build is in scope for this initial development cycle.

Search & create sends a single topic to Wikipedia and retrieves related metadata and thumbnails from Wikimedia. Use Run for private notes. Search results are untrusted text. Imported artwork is limited to embedded raster images, text, simple geometry and numeric mesh data.
