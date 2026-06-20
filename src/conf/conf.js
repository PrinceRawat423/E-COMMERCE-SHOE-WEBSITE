const conf = {
    appwriteUrl: import.meta.env.VITE_APPWRITE_URL?.trim() || '',
    appwriteProjectId: import.meta.env.VITE_APPWRITE_PROJECT_ID?.trim() || '',
    appwriteDatabaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID?.trim() || '',
    appwriteCollectionId: import.meta.env.VITE_APPWRITE_COLLECTION_ID?.trim() || '',
    emailjsServiceId: import.meta.env.EMAILJS_SERVICE_ID?.trim() || '',
    emailjsTemplateId: import.meta.env.EMAILJS_TEMPLATE_ID?.trim() || '',
    emailjsPublicId: import.meta.env.EMAILJS_PUBLIC_KEY?.trim() || ''
}

export default conf
