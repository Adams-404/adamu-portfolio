---
title: Linksy
year: 2026
role: Reverse tethering CLI
tags: [Linux, CLI]
link: https://github.com/Adams-404/linksy
---

Linksy shares a laptop's Wi Fi internet connection with an Android phone, over a cable or
wirelessly, without root. It handles concurrent hotspot mode, USB and Bluetooth tethering from one
command line tool.

The tricky part is hardware: many Wi Fi cards drop the upstream connection when a hotspot starts,
so Linksy sets up a virtual access point, keeps DHCP running and works around channels phones
cannot scan.
