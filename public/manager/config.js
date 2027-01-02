/*
 * Default is private-by-design: no API, no analytics, no automatic sending.
 * Once the backend and actual privacy notice are approved, set apiBase to
 * the exact HTTPS origin; browser sends a question only after opt-in.
 */
export const settings=Object.freeze({
 apiBase:'',
 allowLeadSubmit:false,
 policyUrl:'/#privacy'
});
