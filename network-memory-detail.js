"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createNetworkMemoryDetailTool = createNetworkMemoryDetailTool;
const hub_1 = require("../client/hub");
function createNetworkMemoryDetailTool(store, ctx) {
    return {
        name: "network_memory_detail",
        description: "Fetch the full detail for one Hub search hit using its remoteHitId. Use this after memory_search(scope=group|all) when you need the full shared content.",
        inputSchema: {
            type: "object",
            properties: {
                remoteHitId: {
                    type: "string",
                    description: "The remoteHitId returned by memory_search hub results.",
                },
                hubAddress: {
                    type: "string",
                    description: "Optional hub address override for integration tests or manual routing.",
                },
                userToken: {
                    type: "string",
                    description: "Optional hub bearer token override for integration tests.",
                },
            },
            required: ["remoteHitId"],
        },
        handler: async (input) => (0, hub_1.hubGetMemoryDetail)(store, ctx, {
            remoteHitId: String(input.remoteHitId ?? ""),
            hubAddress: input.hubAddress,
            userToken: input.userToken,
        }),
    };
}
