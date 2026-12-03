// Normalize explicit scanner labels only. Never infer a protocol from a port number.
const aliases:Readonly<Record<string,string>>={
 "microsoft-ds":"smb","ms-wbt-server":"rdp","ms-sql-s":"mssql",
 "oracle-tns":"oracle","wsman":"winrm","domain":"dns","http-alt":"http","https-alt":"https",
 "http-proxy":"http","pop3-ssl":"pop3s","imap-ssl":"imaps","ssl/ldap":"ldaps","ssl/http":"https",
 "ssl/smtp":"smtps","smtp-submission":"submission","rpcbind":"rpcbind",
};
export function canonicalProtocol(value:string):string {
 const label=value.trim().toLowerCase();return Object.prototype.hasOwnProperty.call(aliases,label)?aliases[label]:label;
}
