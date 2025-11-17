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
        this.setStyle('control_blocks');
        this.setTooltip("");
        this.setHelpUrl("");
    },
};

const forever = {
    type: "forever_block",
    message0: "Repeat \n forever %1",
    args0: [
        {
            type: "input_statement",
            name: "DO",
        },
    ],
    previousStatement: null,

    style: "control_blocks",
    helpUrl: "%{BKY_CONTROLS_WHILEUNTIL_HELPURL}",
    tooltip: "Run the blocks inside forever.",
};

export const foreverblock = Blockly.common.createBlockDefinitionsFromJsonArray([
    forever,
]);
