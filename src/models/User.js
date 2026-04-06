// User model
// This is just a plain object definition that describes the shape of a user.
// Nothing fancy — it helps document what a user looks like as it moves
// through the layers, and gives us a consistent place to add computed fields later.

class User {
  constructor({ id, name, email, role, is_active, created_at, updated_at }) {
    this.id         = id;
    this.name       = name;
    this.email      = email;
    this.role       = role;
    this.is_active  = Boolean(is_active);
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  // strip the password hash before sending to the client
  toPublic() {
    const { id, name, email, role, is_active, created_at } = this;
    return { id, name, email, role, is_active, created_at };
  }
}

// valid roles in one place so other layers can import this constant
User.ROLES = ['viewer', 'analyst', 'admin'];

module.exports = User;
