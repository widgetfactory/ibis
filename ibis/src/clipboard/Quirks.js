/**
 * Copyright (c) Moxiecode Systems AB. All rights reserved.
 * Copyright (c) 1999–2015 Ephox Corp. All rights reserved.
 * Copyright (c) 2009–2025 Ryan Demmer. All rights reserved.
 * @note    Forked or includes code from TinyMCE 3.x/4.x/5.x (originally under LGPL 2.1) and relicensed under GPL v2+ per LGPL 2.1 § 3.
 *
 * Licensed under the GNU General Public License version 2 or later (GPL v2+):
 * https://www.gnu.org/licenses/gpl-2.0.html
 */


/**
 * WebKit has a nasty bug where the all computed styles gets added to style attributes when copy/pasting contents.
 * This fix solves that by simply removing the whole style attribute.
 *
 * The paste_webkit_styles option can be set to specify what to keep:
 *  paste_webkit_styles: "none" // Keep no styles
 *  paste_webkit_styles: "all", // Keep all of them
 *  paste_webkit_styles: "font-weight color" // Keep specific ones
 * 
 * @param {Object} self A reference to the plugin.
 * @param {String} content Content that needs to be processed.
 * @return {String} Processed contents.
 */
function removeWebKitStyles(editor, content) {
    // Filter away styles that isn't matching the target node
    var webKitStyles = editor.settings.paste_webkit_styles;

    if (editor.settings.paste_remove_styles_if_webkit !== true || webKitStyles == "all") {
        return content;
    }

    if (webKitStyles) {
        webKitStyles = webKitStyles.split(/[, ]/);
    }

    // Keep specific styles that doesn't match the current node computed style
    if (webKitStyles) {
        var dom = editor.dom,
            node = editor.selection.getNode();

        content = content.replace(/(<[^>]+) style="([^"]*)"([^>]*>)/gi, function (all, before, value, after) {
            var inputStyles = dom.parseStyle(value, 'span'),
                outputStyles = {};

            if (webKitStyles === "none") {
                return before + after;
            }

            for (var i = 0; i < webKitStyles.length; i++) {
                var inputValue = inputStyles[webKitStyles[i]],
                    currentValue = dom.getStyle(node, webKitStyles[i], true);

                if (/color/.test(webKitStyles[i])) {
                    inputValue = dom.toHex(inputValue);
                    currentValue = dom.toHex(currentValue);
                }

                if (currentValue != inputValue) {
                    outputStyles[webKitStyles[i]] = inputValue;
                }
            }

            outputStyles = dom.serializeStyle(outputStyles, 'span');
            if (outputStyles) {
                return before + ' style="' + outputStyles + '"' + after;
            }

            return before + after;
        });
    } else {
        // Remove all external styles
        content = content.replace(/(<[^>]+) style="([^"]*)"([^>]*>)/gi, '$1$3');
    }

    // Keep internal styles
    content = content.replace(/(<[^>]+) data-mce-style="([^"]+)"([^>]*>)/gi, function (all, before, value, after) {
        return before + ' style="' + value + '"' + after;
    });

    return content;
}
var setup = function (editor) {
    if (ibis.isWebKit) {
        editor.onPastePreProcess.add(function (editor, o) {
            if (!o.isWordContent) {
                o.content = removeWebKitStyles(editor, o.content);
            }
        });
    }
};

export {
    setup
};