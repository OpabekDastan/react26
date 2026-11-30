// Data models returned by the CollabHub API (JSDoc, used by the services and the README).

/**
 * @typedef {Object} User
 * @property {number} id
 * @property {string} email
 * @property {string} full_name
 * @property {"business"|"blogger"} role
 * @property {"en"|"ru"|"kk"} preferred_language
 * @property {boolean} is_email_verified
 * @property {string} created_at
 */

/**
 * Primary entity (items).
 * @typedef {Object} Campaign
 * @property {number} id
 * @property {string} title
 * @property {string} description
 * @property {"instagram"|"tiktok"|"youtube"|"telegram"} platform
 * @property {"draft"|"active"|"closed"} status
 * @property {string} budget            decimal string, KZT
 * @property {string} start_date        YYYY-MM-DD
 * @property {string} end_date          YYYY-MM-DD
 * @property {number} days_left
 * @property {{id:number,name:string,slug:string}} niche
 * @property {string} company_name
 * @property {number} applications_count
 * @property {{id:number,full_name:string,company_name:string,city:string,website:string,description:string}} [business]
 * @property {number} [saved_count]
 * @property {{id:number,status:string,offered_price:string}|null} [my_application]
 * @property {boolean} [is_saved]
 * @property {boolean} [is_owner]
 */

/**
 * Secondary entity with full CRUD: an application of a blogger to a campaign.
 * @typedef {Object} Collaboration
 * @property {number} id
 * @property {number} campaign
 * @property {string} campaign_title
 * @property {string} campaign_platform
 * @property {string} campaign_budget
 * @property {string} company_name
 * @property {number} blogger
 * @property {string} blogger_name
 * @property {string} blogger_nickname
 * @property {string} offered_price
 * @property {string} message
 * @property {"sent"|"accepted"|"rejected"|"withdrawn"|"expired"} status
 * @property {number|null} contract_id
 * @property {string} created_at
 */

/**
 * Third resource (business feature): a contract made from an accepted application.
 * @typedef {Object} Contract
 * @property {number} id
 * @property {"draft"|"agreed"|"in_progress"|"completed"|"cancelled"} status
 * @property {string} total_amount
 * @property {string} deadline
 * @property {{id:number,title:string,platform:string}} campaign
 * @property {{id:number,full_name:string,nickname:string}} blogger
 * @property {{id:number,full_name:string,company_name:string}} business
 * @property {"business"|"blogger"|null} my_side
 * @property {Array<{id:number,content_type:string,quantity:number,price:string,subtotal:string}>} [items]
 * @property {number} [posts_submitted]
 * @property {number} [posts_approved]
 * @property {number|null} [my_review_id]
 * @property {string} [cancel_reason]
 */

/**
 * @typedef {Object} Deliverable
 * @property {number} id
 * @property {number} contract
 * @property {string} post_url
 * @property {string} published_at
 * @property {"submitted"|"approved"|"needs_changes"} status
 * @property {number} views
 * @property {number} likes
 * @property {number} comments
 * @property {string} business_comment
 */

/**
 * Personalized record: a saved campaign with a private note.
 * @typedef {Object} SavedCampaign
 * @property {number} id
 * @property {number} campaign
 * @property {Campaign} campaign_data
 * @property {string} note
 * @property {string} created_at
 */

/**
 * Paginated list answer.
 * @template T
 * @typedef {Object} Page
 * @property {number} count
 * @property {number} page
 * @property {number} page_size
 * @property {number} total_pages
 * @property {T[]} results
 */

export {};
