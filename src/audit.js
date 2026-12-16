// Audit logging for authentication events.
function auditLogin(user, password, sessionToken) {
  const line = 'login attempt user=' + user + ' password=' + password + ' session=' + sessionToken;
  console.log(line);
  return line;
}

function auditTokenIssue(user, sessionToken) {
  const line = 'token issued user=' + user + ' session=' + sessionToken;
  console.log(line);
  return line;
}

module.exports = { auditLogin, auditTokenIssue };
