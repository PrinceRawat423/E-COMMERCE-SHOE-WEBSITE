import {Client, Account, Databases} from 'appwrite'
import conf from '../conf/conf.js';

const client = new Client();

const isValidHttpUrl = (value) => {
    try {
        const parsed = new URL(value);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (error) {
        return false;
    }
};

export const appwriteConfigError = (!isValidHttpUrl(conf.appwriteUrl) || !conf.appwriteProjectId)
    ? `Appwrite config missing: ${[
        !isValidHttpUrl(conf.appwriteUrl) ? 'VITE_APPWRITE_URL' : '',
        !conf.appwriteProjectId ? 'VITE_APPWRITE_PROJECT_ID' : ''
    ].filter(Boolean).join(', ')} in .env`
    : "";

if (!appwriteConfigError) {
    client.setEndpoint(conf.appwriteUrl).setProject(conf.appwriteProjectId);
}

export const account = new Account(client)

// Database

export const databases = new Databases(client,conf.appwriteDatabaseId)
