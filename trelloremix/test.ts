import { getToken } from "./src/services/api";
import api from "./src/services/api";
async function test() {
    const workspaces = await api.get("/members/me/organizations");
    console.log("Workspaces :", workspaces.data);
}
test().catch(console.error);
