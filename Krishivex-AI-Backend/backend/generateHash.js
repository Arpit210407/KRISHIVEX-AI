const bcrypt = require("bcryptjs");

(async () => {
  const hash = await bcrypt.hash("Arpit@6386", 10);
  console.log(hash);
})();