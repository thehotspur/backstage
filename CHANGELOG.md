# Changelog

## 0.2.0

- `mount(application)` mounts the dashboard at `/dev`; `mount_at` takes another path and `mount_with_mail(application, outbox)` adds the mail outbox. They replace the route-list functions.
- The dashboard lists only the tools the app installed: its own pages, and a card for each page another spur registers. It no longer depends on blueprint, and serves its own stylesheets.
- `hotspur install backstage` mounts it.

## 0.1.0

- Initial release of `backstage`, a Hotspur spur.
- Licensed under the Apache License, Version 2.0.
