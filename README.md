# backstage

[![Hotspur spur](https://img.shields.io/badge/hotspur-spur-211C1B?style=for-the-badge&logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA2NzAgNjg3IiB3aWR0aD0iNjcwIiBoZWlnaHQ9IjY4NyI+PGRlZnM+PC9kZWZzPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAuMDAwMDAwLDY4Ny4wMDAwMDApIHNjYWxlKDAuMTAwMDAwLC0wLjEwMDAwMCkiPjxwYXRoIGZpbGw9IiNGRjZBMDAiIGQ9Ik01NzIwIDYzNzAgYy0zMzcgLTQwIC02NTkgLTIxOSAtODMxIC00NjIgLTEzNCAtMTkxIC0xNzUgLTMwOSAtNTA1IC0xNDY4IC03NSAtMjYxIC0xNDIgLTQ4NyAtMTUwIC01MDMgLTIwIC0zNyAtMzcgLTQyIC0xOTQgLTU2IC03NCAtNyAtMjYzIC0yNSAtNDIwIC00MSAtNDEwIC00MiAtNjU5IC02MiAtNjc3IC01NiAtMTkgOCAtMTUgMzUgMjUgMTQ2IDI4IDc3IDcxIDIyNCAxODQgNjI1IDcwIDI1MSAyMTYgODM4IDIyOCA5MTggMzcgMjQ3IC01NiA0NTYgLTI2MiA1OTMgLTExMCA3NCAtMTU5IDg3IC0zMzYgOTIgLTQzOCAxMiAtNzg4IC0xNTYgLTEwMDAgLTQ4MCAtOTcgLTE1MCAtMTU2IC0zMzcgLTM5MiAtMTI1MyAtMjggLTExMCAtOTEgLTM0OCAtMTQwIC01MzAgLTM1OSAtMTMzOCAtNzQ0IC0yODYxIC03NjAgLTMwMDYgLTMxIC0yODQgMTIyIC01MDggNDE4IC02MTMgMzUwIC0xMjQgODY5IDc0IDExMDAgNDE5IDEwMCAxNTAgMTYyIDMxOSAyNTIgNjg5IDMyIDEzMyA4MyAzMzEgMTEzIDQ0MSAzMCAxMTAgNjkgMjY1IDg3IDM0NSA0MiAxOTEgNDkgMjA2IDk3IDIxOSA4MCAyMSA3MTkgMTAyIDk1OCAxMjEgMTM4IDExIDI2NCAyMyAyODIgMjYgNDIgOCA3MyAtMyA3MyAtMjYgMCAtMTAgLTI1IC05NiAtNTUgLTE5MSAtNjIgLTE5NSAtMjM2IC04NjkgLTI2MCAtMTAwMyAtNDUgLTI2MSAwIC00NTAgMTQzIC01OTQgMjYwIC0yNjIgODEwIC0yMzIgMTE4MCA2NCAxODUgMTQ4IDI4MSAzMjAgMzgyIDY4MSAyMyA4MSA2NCAyMjUgOTEgMzE5IDI3IDk0IDU4IDIxMSA2OSAyNjAgMTEgNDkgNDcgMTg0IDgwIDI5OSAzMiAxMTYgMTAyIDM3NCAxNTUgNTc1IDUzIDIwMSAxMTQgNDI0IDEzNSA0OTUgNTEgMTY3IDE1MSA1MjkgMjQxIDg2NSA2MiAyMzQgMTEzIDQxMSAxOTUgNjg1IDEzIDQ0IDQ0IDE1NCA2OCAyNDUgNTAgMTg2IDY0IDIyMyAxMjkgMzMzIDc3IDEyOSA3OSAxNjQgMzAgNDAxIC00NCAyMTMgLTcxIDI2MyAtMTYxIDI5NiAtMzEgMTIgLTcyIDMzIC05MCA0NiAtMTAzIDc5IC0yNzIgMTA4IC00ODIgODR6Ii8+PC9nPjwvc3ZnPgo=)](https://github.com/thehotspur/catalogue)
[![Tests](https://img.shields.io/github/actions/workflow/status/thehotspur/backstage/test.yml?branch=main&style=for-the-badge&label=tests)](https://github.com/thehotspur/backstage/actions/workflows/test.yml)

Development tools for Hotspur apps: one dashboard for the API explorer, errors, the app watcher, requests, routes, the runtime and the local mail outbox.

## Installation

```sh
hotspur install backstage
```

## Usage

```pooka
module main

import hotspur as app
import pooka/http
import backstage

main() {
  let routes = [app.get("/", fn(_request) { http.text(200, "Bookshop") })]
  let application = app.Application(routes, [], [], app.Environment.Development, True)
  let mounted = backstage.mount(application)
  assert mounted.routes != routes
}
```

The dashboard at `/dev` shows the app watcher, the routes and the runtime,
and a card for every tool the app's other spurs add, such as blueprint's
API explorer or blackbox's errors. `mount_with_mail` adds the local mail
outbox. It exists only in development.

## Licence

Licensed under the [Apache License, Version 2.0](LICENSE).
