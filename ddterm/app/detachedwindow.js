// SPDX-FileCopyrightText: 2026 Luca Favini
//
// SPDX-License-Identifier: GPL-3.0-or-later

import GLib from 'gi://GLib';
import GObject from 'gi://GObject';
import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk';

import { Notebook } from './notebook.js';

/*
 * This should not be a Gtk.ApplicationWindow. The shell extension manages all
 * application windows of ddterm as drop-down windows (see shell/windowmatch.js).
 */
export class DetachedWindow extends Gtk.Window {
    static [GObject.GTypeName] = 'DDTermDetachedWindow';

    static [Gtk.template] =
        GLib.Uri.resolve_relative(import.meta.url, './ui/detachedwindow.ui', GLib.UriFlags.NONE);

    static [Gtk.children] = [
        'notebook',
    ];

    static [GObject.properties] = {
        'transparent-background': GObject.ParamSpec.boolean(
            'transparent-background',
            null,
            null,
            GObject.ParamFlags.READWRITE | GObject.ParamFlags.EXPLICIT_NOTIFY,
            false
        ),
    };

    static {
        GObject.type_ensure(Notebook);

        GObject.registerClass(this);
    }

    constructor({ settings, terminal_settings, ...params }) {
        super(params);

        const visual = this.get_screen().get_rgba_visual();

        if (visual)
            this.set_visual(visual);

        this.notebook.terminal_settings = terminal_settings;
        this.notebook.bind_settings(settings);

        this.notebook.bind_property(
            'current-title',
            this,
            'title',
            GObject.BindingFlags.SYNC_CREATE
        );

        // The last tab can be dragged out and then dropped back
        this.notebook.view.connect(
            'notify::is-transferring-page',
            this._close_if_empty.bind(this)
        );

        settings.bind(
            'tab-show-shortcuts',
            this.notebook,
            'tab-show-shortcuts',
            Gio.SettingsBindFlags.GET
        );

        settings.bind(
            'transparent-background',
            this,
            'transparent-background',
            Gio.SettingsBindFlags.GET
        );
    }

    get transparent_background() {
        return this.get_style_context().has_class('transparent-background');
    }

    set transparent_background(value) {
        if (value === this.transparent_background)
            return;

        if (value)
            this.get_style_context().add_class('transparent-background');
        else
            this.get_style_context().remove_class('transparent-background');

        this.notify('transparent-background');
    }

    _close_if_empty() {
        if (this.notebook.n_pages === 0 && !this.notebook.view.is_transferring_page)
            this.close();
    }

    _delete_event() {
        if (this.notebook.n_pages === 0)
            return false;

        // Tabs ask for confirmation if necessary. The window closes after the last tab.
        this.notebook.close_all_pages();

        return true;
    }

    _attach_clicked() {
        this.notebook.emit('attach', this.notebook.current_child);
    }
}
