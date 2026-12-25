# ddterm

Fork of [ddterm] with customizations for personal use.

[ddterm]: https://github.com/ddterm/gnome-shell-extension-ddterm

## Customizations

### Running command indicator

The panel icon shows a red dot while a command is running in the drop-down
terminal. The dot goes away when the command ends.

Use case: start a long command, hide the terminal and see when it is done
without opening the terminal again.

- Very short commands, like `ls`, are ignored.
- Programs that stay open, like `vim` or `ssh`, count as running commands.
- Detached windows are not counted.

### Detached windows

A tab can be moved to a normal window that does not drop down and does not
hide. The running command is not interrupted.

Use case: keep a terminal open next to other windows and still use the
drop-down terminal for quick commands.

- To detach a tab, right click on the terminal or on the tab and select "Detach
  Tab to Separate Window".
- To move it back, use the button in the title bar of the window or the same
  menu.
- A keyboard shortcut can be set in the preferences. It is not set by default.
- Detached windows are restored after a restart, like the other tabs.

## Install

Install the build tools (Fedora):

```sh
sudo dnf install meson ninja-build gettext libxslt
```

Build and install the extension from the folder of this repository:

```sh
meson setup build-dir
ninja -C build-dir user-install
```

Log out and log in again, then enable the extension:

```sh
gnome-extensions enable ddterm@amezin.github.com
```

This replaces the original ddterm extension if it is installed. The settings
are kept.
