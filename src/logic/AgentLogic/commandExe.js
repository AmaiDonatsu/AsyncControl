import { executeCommand } from "../api/apiAsyncServer";

const interpreter = async (command) => {
    if (command.test) {
        const testArgs = command.test || {};
        return await executeCommand("test-command", testArgs);
    }
};

export default interpreter;