export interface Workspace {
    id: string;
    displayName: string;
    name: string;
    desc?: string;
    url?: string;
    logoUrl?: string;
}
export interface Board {
    id: string;
    name: string;
    desc?: string;
    closed: boolean;
    idOrganization: string | null;
    prefs?: {
        backgroundColor?: string;
        backgroundImage?: string;
        backgroundImageScaled?: {
            width: number;
            height: number;
            url: string;
        }[];
    };
    url?: string;
    shortUrl?: string;
}
export interface Card {
    id: string;
    name: string;
    desc?: string;
    closed: boolean;
    idList: string;
    idBoard: string;
    pos: number;
    due?: string | null;
    dueComplete?: boolean;
    labels?: Label[];
    members?: Member[];
}
export interface Label {
    id: string;
    name: string;
    color: string;
}
export interface Member {
    id: string;
    fullName: string;
    username: string;
    avatarUrl?: string;
}
export interface CreateWorkspacePayload {
    displayName: string;
    name?: string;
    desc?: string;
}
export interface UpdateWorkspacePayload {
    displayName?: string;
    name?: string;
    desc?: string;
}
export interface CreateBoardPayload {
    name: string;
    desc?: string;
    idOrganization?: string;
    defaultLists?: boolean;
}
export interface UpdateBoardPayload {
    name?: string;
    desc?: string;
    closed?: boolean;
}
