/**
 * @license
 * Copyright 2023 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

import * as Blockly from "blockly/core";

Blockly.Blocks["delay"] = {
    init: function () {
        this.appendDummyInput().appendField("Wait");
        this.appendDummyInput().appendField(new Blockly.FieldNumber(1), "NAME");
        this.appendDummyInput().appendField("seconds");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
        this.setTooltip("");
        this.setHelpUrl("");
    },
};
