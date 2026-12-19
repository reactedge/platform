---
name: platform
description: Maintain ReactEdge platform launch scripts under launcher/scripts/ and their mise tasks.
---

Keep launch scripts short, readable and free of new dependencies.
Use them to pass arguments to existing tools and return their exit status.
Launchers need no dedicated test suite. Check shell syntax and run the affected command directly.
