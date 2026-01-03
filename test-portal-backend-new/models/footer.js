const { mongoose } = require('mongoose');

const FooterSchema = new mongoose.Schema({
    terms_conditions: String,
    refund_policy: String,
    about_us: String,
    contact_us: String,
    privacy_policy: String
}, {collection: 'footer', timestamps: true});

const Footer = mongoose.model('footer', FooterSchema);

module.exports = {
    Footer
};