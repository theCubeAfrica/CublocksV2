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

// Block for 'do while/until' loop.
// const forever = {
//     type: "forever_block",
//     message0: "%1 %2",
//     args0: [
//         {
//             type: "field_dropdown",
//             name: "MODE",
//             options: [
//                 ["%{BKY_CONTROLS_WHILEUNTIL_OPERATOR_WHILE}", "WHILE"],
//                 ["%{BKY_CONTROLS_WHILEUNTIL_OPERATOR_UNTIL}", "UNTIL"],
//             ],
//         },
//         {
//             type: "input_value",
//             name: "BOOL",
//             check: "Boolean",
//         },
//     ],
//     message1: "forever %1",
//     args1: [
//         {
//             type: "input_statement",
//             name: "DO",
//         },
//     ],
//     previousStatement: null,

//     style: "loop_blocks",
//     helpUrl: "%{BKY_CONTROLS_WHILEUNTIL_HELPURL}",
//     extensions: ["controls_whileUntil_tooltip"],
// };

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

    style: "loop_blocks",
    helpUrl: "%{BKY_CONTROLS_WHILEUNTIL_HELPURL}",
    tooltip: "Run the blocks inside forever.",
};

export const foreverblock = Blockly.common.createBlockDefinitionsFromJsonArray([
    forever,
]);
