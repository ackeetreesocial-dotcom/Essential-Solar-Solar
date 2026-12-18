import { useState } from 'react';
import { User, Phone, MapPin, Key, CreditCard, Mail, Trash2, X, AlertTriangle, Plus, Check } from 'lucide-react';
import { Customer, SavedAddress, SavedPayment } from '../../types';
import { useCustomerAuth } from '../../context/CustomerAuthContext';
import { updatePassword } from 'firebase/auth';

interface AccountSettingsViewProps {
  profile: Customer;
  onUpdateProfile: (updates: Partial<Customer>) => Promise<void>;
  onAddAddress: (address: SavedAddress) => Promise<void>;
  onUpdateAddress: (addressId: string, updates: Partial<SavedAddress>) => Promise<void>;
  onDeleteAddress: (addressId: string) => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

export default function AccountSettingsView({
  profile,
  onUpdateProfile,
  onAddAddress,
  onUpdateAddress,
  onDeleteAddress,
  onDeleteAccount
}: AccountSettingsViewProps) {
  const { customerUser } = useCustomerAuth();

  // Tab states for Sub-settings pages
  const [subTab, setSubTab] = useState<'profile' | 'addresses' | 'security' | 'preferences'>('profile');

  // Profile Form States
  const [firstName, setFirstName] = useState(profile.firstName || '');
  const [lastName, setLastName] = useState(profile.lastName || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [location] = useState(profile.location || 'Jamaica');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Password change States
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  // Address Dialog states
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [addrName, setAddrName] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrParish, setAddrParish] = useState('St. Ann');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrDefault, setAddrDefault] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);
  const [confirmRemoveAddrId, setConfirmRemoveAddrId] = useState<string | null>(null);

  // Deletion modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Email Notification Preferences Checkboxes
  const [prefPromo, setPrefPromo] = useState(profile.emailPreferences?.promotional ?? true);
  const [prefOrder, setPrefOrder] = useState(profile.emailPreferences?.orderUpdates ?? true);
  const [prefRev, setPrefRev] = useState(profile.emailPreferences?.reviews ?? true);
  const [prefSaving, setPrefSaving] = useState(false);
  const [prefMessage, setPrefMessage] = useState<string | null>(null);

  // Saved payments list state
  const [payments, setPayments] = useState<SavedPayment[]>(profile.savedPayments || []);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(false);
    setProfileError(null);
    try {
      await onUpdateProfile({
        firstName,
        lastName,
        name: `${firstName} ${lastName}`.trim(),
        phone,
        location
      });
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 2500);
    } catch {
      setProfileError('Failed updating profile settings. Please try again.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Password inputs do not match.');
      return;
    }

    if (!customerUser) return;

    setPasswordSaving(true);
    try {
      await updatePassword(customerUser, newPassword);
      setPasswordSuccess(true);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setPasswordError(err.message || 'Unable to update password. Authentication session may need re-login.');
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrStreet || !addrPhone) return;
    setAddrError(null);

    const payload: SavedAddress = {
      id: editingAddress?.id || `addr_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      name: addrName || 'Shipping Address',
      street: addrStreet,
      parish: addrParish,
      phone: addrPhone,
      isDefault: addrDefault
    };

    try {
      if (editingAddress) {
        await onUpdateAddress(editingAddress.id, payload);
      } else {
        await onAddAddress(payload);
      }
      setShowAddressModal(false);
      setEditingAddress(null);
      setAddrName('');
      setAddrStreet('');
      setAddrPhone('');
      setAddrDefault(false);
    } catch {
      setAddrError('Error saving destination address. Please try again.');
    }
  };

  const handleEditAddressButton = (addr: SavedAddress) => {
    setEditingAddress(addr);
    setAddrName(addr.name);
    setAddrStreet(addr.street);
    setAddrParish(addr.parish);
    setAddrPhone(addr.phone);
    setAddrDefault(addr.isDefault);
    setAddrError(null);
    setShowAddressModal(true);
  };

  const handleDeleteAddressButton = async (id: string) => {
    if (confirmRemoveAddrId !== id) {
      setConfirmRemoveAddrId(id);
      return;
    }
    setConfirmRemoveAddrId(null);
    await onDeleteAddress(id);
  };

  const handleSavePreferences = async () => {
    setPrefSaving(true);
    setPrefMessage(null);
    try {
      await onUpdateProfile({
        emailPreferences: {
          promotional: prefPromo,
          orderUpdates: prefOrder,
          reviews: prefRev
        }
      });
      setPrefMessage('Preferences saved successfully.');
      setTimeout(() => setPrefMessage(null), 2500);
    } catch {
      setPrefMessage('Failed saving notification preferences.');
    } finally {
      setPrefSaving(false);
    }
  };

  const handlePaymentRemove = (id: string) => {
    const updated = payments.filter(pm => pm.id !== id);
    setPayments(updated);
    onUpdateProfile({ savedPayments: updated });
  };

  const handleDeleteAccountFinal = async () => {
    setDeleteError(null);
    if (deleteConfirmText !== 'DELETE') {
      setDeleteError('Verification keyword is incorrect.');
      return;
    }
    setDeleting(true);
    try {
      await onDeleteAccount();
    } catch {
      setDeleteError('Please sign in again and retry deleting your account.');
    } finally {
      setDeleting(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-[#232522] placeholder:text-[#54524C]/70 text-sm transition-colors';

  return (
    <div className="space-y-6 font-sans">

      {/* Settings Navigation Tabs Row */}
      <div className="flex border-b border-[#D6CCB9] overflow-x-auto whitespace-nowrap gap-6 pb-px">
        {[
          { key: 'profile', label: 'My Profile', icon: User },
          { key: 'addresses', label: 'Saved Addresses', icon: MapPin },
          { key: 'security', label: 'Login Security', icon: Key },
          { key: 'preferences', label: 'Subscriptions', icon: Mail }
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = subTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setSubTab(tab.key as any)}
              className={`flex items-center gap-2 pb-3.5 border-b-2 font-semibold text-xs uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#785B32] text-[#232522]'
                  : 'border-transparent text-[#54524C] hover:text-[#232522]'
              }`}
            >
              <IconComp size={15} className={isActive ? 'text-[#785B32]' : 'text-[#54524C]'} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SUB-SETTING: GENERAL PROFILE */}
      {subTab === 'profile' && (
        <form onSubmit={handleProfileSubmit} className="space-y-5 bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-6">
          {profileError && (
            <div className="p-3 bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#A63A32] text-xs font-semibold rounded-md">
              {profileError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                First Name
              </label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                Last Name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
              Phone Contact
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#54524C]">
                <Phone size={14} />
              </span>
              <input
                type="text"
                placeholder="e.g. +1 876-555-7652"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-4 py-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-[#232522] placeholder:text-[#54524C]/70 text-sm transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
              Registered Parish
            </label>
            <input
              type="text"
              placeholder="St. Ann, Jamaica"
              value={location}
              disabled
              className="w-full px-4 py-3 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md text-[#54524C] text-sm cursor-not-allowed font-medium opacity-75"
            />
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-[#D6CCB9]">
            {profileSuccess ? (
              <span className="text-xs text-[#2F5D46] font-semibold flex items-center gap-1.5">
                <Check size={14} /> Profile updated successfully!
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={profileSaving}
              className="es-btn-primary py-2.5 px-5 text-xs uppercase tracking-wider"
            >
              {profileSaving ? 'Saving...' : 'Save Profile Details'}
            </button>
          </div>
        </form>
      )}

      {/* SUB-SETTING: ADDRESSES CRUD */}
      {subTab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <h4 className="font-sans font-semibold tracking-tight text-base text-[#232522]">
              Manage Saved Shipping Destinations
            </h4>
            <button
              onClick={() => {
                setEditingAddress(null);
                setAddrName('');
                setAddrStreet('');
                setAddrPhone('');
                setAddrDefault(false);
                setAddrError(null);
                setShowAddressModal(true);
              }}
              className="es-btn-primary py-2 px-4 text-xs"
            >
              <Plus size={14} /> Add New Address
            </button>
          </div>

          {(!profile.addresses || profile.addresses.length === 0) ? (
            <div className="bg-[#F7F4ED] rounded-lg p-10 border border-dashed border-[#D6CCB9] text-center">
              <MapPin size={24} className="text-[#54524C] mx-auto mb-2" />
              <p className="text-xs text-[#54524C] font-medium leading-relaxed">
                No shipping addresses saved yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {profile.addresses.map((addr) => (
                <div key={addr.id} className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-5 relative overflow-hidden">
                  {addr.isDefault && (
                    <span className="absolute top-0 right-0 bg-[#232522] text-[#F7F4ED] text-[10px] font-semibold uppercase px-2.5 py-1 rounded-bl-md tracking-wider">
                      Default Shipping
                    </span>
                  )}
                  <h5 className="font-sans font-semibold tracking-tight text-sm text-[#232522] mb-1.5">
                    {addr.name}
                  </h5>
                  <p className="text-xs text-[#54524C] leading-relaxed mb-1">{addr.street}</p>
                  <p className="text-[11px] text-[#232522] font-semibold tracking-wider uppercase">{addr.parish}, JAMAICA</p>
                  <p className="text-xs text-[#54524C] font-medium mt-1">Phone: {addr.phone}</p>

                  <div className="flex gap-4 pt-3.5 mt-4 border-t border-[#D6CCB9] text-xs font-semibold">
                    <button
                      onClick={() => handleEditAddressButton(addr)}
                      className="text-[#785B32] hover:text-[#232522] underline underline-offset-2 cursor-pointer transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteAddressButton(addr.id)}
                      className="text-[#A63A32] hover:text-[#8B2E27] underline underline-offset-2 cursor-pointer transition-colors"
                    >
                      {confirmRemoveAddrId === addr.id ? 'Confirm Remove?' : 'Remove'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUB-SETTING: LOGIN SECURITY */}
      {subTab === 'security' && (
        <div className="space-y-6">
          <form onSubmit={handlePasswordSubmit} className="space-y-4 bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-6">
            <h4 className="font-sans font-semibold tracking-tight text-base text-[#232522] border-b border-[#D6CCB9] pb-3">
              Update Password
            </h4>

            {passwordError && (
              <div className="p-3 bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#A63A32] text-xs rounded-md font-semibold">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="p-3 bg-[#2F5D46]/10 border border-[#2F5D46]/30 text-[#2F5D46] text-xs rounded-md font-semibold flex items-center gap-1.5">
                <Check size={14} /> Your account password has been updated securely.
              </div>
            )}

            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                New Password (8 chars min)
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={passwordSaving}
                className="es-btn-secondary py-2.5 px-5 text-xs uppercase tracking-wider"
              >
                {passwordSaving ? 'Updating...' : 'Change Account Password'}
              </button>
            </div>
          </form>

          {/* Saved Payment Methods Details */}
          <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-6 space-y-4">
            <h4 className="font-sans font-semibold tracking-tight text-base text-[#232522] border-b border-[#D6CCB9] pb-3">
              Tokenized Saved Payments
            </h4>

            <p className="text-xs text-[#54524C] leading-relaxed">
              For PCI compliance, Essential Solar never stores raw card numbers. Saved payment references are handled securely via gateway tokens.
            </p>

            {payments.length === 0 ? (
              <p className="text-xs text-[#54524C] text-center py-4 font-medium bg-[#EAE4D9]/65 rounded-md border border-[#D6CCB9]">
                No saved payment methods on file.
              </p>
            ) : (
              <div className="space-y-3">
                {payments.map(pm => (
                  <div key={pm.id} className="flex justify-between items-center p-3.5 bg-[#EAE4D9]/65 rounded-md border border-[#D6CCB9]">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#232522] rounded-md text-[#B7A486]">
                        <CreditCard size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-[#232522]">{pm.brand} ending in {pm.last4}</p>
                        <p className="text-[11px] text-[#54524C]">Expires: {pm.expiry}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handlePaymentRemove(pm.id)}
                      className="p-1.5 hover:bg-[#A63A32]/10 text-[#54524C] hover:text-[#A63A32] rounded-md transition-colors cursor-pointer"
                      aria-label={`Remove card ending in ${pm.last4}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DELETE ACCOUNT CONTAINER */}
          <div className="bg-[#A63A32]/8 border border-[#A63A32]/30 rounded-lg p-6 space-y-4">
            <h4 className="font-sans font-semibold tracking-tight text-base text-[#A63A32] flex items-center gap-2">
              <AlertTriangle size={18} /> Danger Zone
            </h4>
            <p className="text-xs text-[#8B2E27] leading-relaxed">
              Permanently erase your customer profile record. Saved addresses, wishlist items, and account linkages will be removed.
            </p>
            <button
              onClick={() => { setDeleteError(null); setDeleteConfirmText(''); setShowDeleteModal(true); }}
              className="bg-[#A63A32] text-[#F7F4ED] font-semibold py-2.5 px-4 rounded-md text-xs transition-colors hover:bg-[#8B2E27] cursor-pointer"
            >
              Request Account Deletion
            </button>
          </div>
        </div>
      )}

      {/* SUB-SETTING: PREFERENCES */}
      {subTab === 'preferences' && (
        <div className="bg-[#F7F4ED] border border-[#D6CCB9] rounded-lg p-6 space-y-6">
          <div className="border-b border-[#D6CCB9] pb-3">
            <h4 className="font-sans font-semibold tracking-tight text-base text-[#232522]">Notification Preferences</h4>
            <p className="text-xs text-[#54524C] mt-1">Select which email updates you would like to receive.</p>
          </div>

          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={prefPromo}
                onChange={(e) => setPrefPromo(e.target.checked)}
                className="rounded border-[#D6CCB9] accent-[#232522] w-4 h-4 cursor-pointer mt-0.5"
              />
              <div>
                <p className="text-xs font-semibold text-[#232522]">Solar newsletters, offers, and promotions</p>
                <p className="text-xs text-[#54524C] mt-0.5">Receive occasional limited-time savings for solar equipment and accessories.</p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={prefOrder}
                onChange={(e) => setPrefOrder(e.target.checked)}
                className="rounded border-[#D6CCB9] accent-[#232522] w-4 h-4 cursor-pointer mt-0.5"
              />
              <div>
                <p className="text-xs font-semibold text-[#232522]">Order &amp; Shipping Updates</p>
                <p className="text-xs text-[#54524C] mt-0.5">Recommended. Automatically receive parcel status and quotation notifications.</p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={prefRev}
                onChange={(e) => setPrefRev(e.target.checked)}
                className="rounded border-[#D6CCB9] accent-[#232522] w-4 h-4 cursor-pointer mt-0.5"
              />
              <div>
                <p className="text-xs font-semibold text-[#232522]">Product Feedback Invitations</p>
                <p className="text-xs text-[#54524C] mt-0.5">Receive review invitations after delivery to help other Jamaican homeowners.</p>
              </div>
            </label>
          </div>

          <div className="flex justify-between items-center pt-3 border-t border-[#D6CCB9]">
            {prefMessage ? (
              <span className="text-xs font-semibold text-[#2F5D46] flex items-center gap-1.5">
                <Check size={14} /> {prefMessage}
              </span>
            ) : (
              <span />
            )}
            <button
              onClick={handleSavePreferences}
              disabled={prefSaving}
              className="es-btn-primary py-2.5 px-5 text-xs uppercase tracking-wider"
            >
              {prefSaving ? 'Updating...' : 'Save Preferences'}
            </button>
          </div>
        </div>
      )}

      {/* CREATE / EDIT shipping address Modal overlay popup */}
      {showAddressModal && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-[#232522]/60 backdrop-blur-sm font-sans">
          <div className="bg-[#F7F4ED] rounded-lg max-w-md w-full shadow-2xl overflow-hidden border border-[#D6CCB9]">
            <div className="surface-dark bg-[#232522] text-[#F7F4ED] p-5 flex justify-between items-center">
              <h3 className="font-sans font-semibold text-sm uppercase tracking-[0.08em] text-[#F7F4ED]">
                {editingAddress ? 'Modify Shipping Destination' : 'New Delivery Address'}
              </h3>
              <button
                onClick={() => setShowAddressModal(false)}
                className="p-1 hover:bg-[#F7F4ED]/10 rounded-md text-[#F7F4ED] cursor-pointer"
                aria-label="Close address dialog"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddressSubmit} className="p-6 space-y-4">
              {addrError && (
                <div className="p-3 bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#A63A32] text-xs font-semibold rounded-md">
                  {addrError}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                  Preset Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Home, Office, Hope Road HQ"
                  value={addrName}
                  onChange={(e) => setAddrName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-xs text-[#232522] placeholder:text-[#54524C]/70"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 15 DaCosta Drive, Shop #4"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-xs text-[#232522] placeholder:text-[#54524C]/70"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                  Jamaica Parish
                </label>
                <select
                  value={addrParish}
                  onChange={(e) => setAddrParish(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-xs text-[#232522]"
                >
                  {['Kingston', 'St. Andrew', 'St. Ann', 'St. James', 'Westmoreland', 'Manchester', 'Clarendon', 'St. Catherine', 'Portland', 'St. Mary', 'St. Elizabeth', 'Trelawny', 'Hanover', 'St. Thomas'].map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase text-[#54524C] tracking-[0.08em] mb-1.5">
                  Contact Phone
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1-876-000-0000"
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#EAE4D9]/65 border border-[#D6CCB9] rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#232522] text-xs text-[#232522] placeholder:text-[#54524C]/70"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#232522] select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrDefault}
                  onChange={(e) => setAddrDefault(e.target.checked)}
                  className="rounded border-[#D6CCB9] accent-[#232522] w-4 h-4 cursor-pointer"
                />
                Set as default delivery address
              </label>

              <button
                type="submit"
                className="w-full es-btn-primary py-3 text-xs uppercase tracking-wider"
              >
                Save Shipping Address
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FINAL DELETE USER ACCOUNT MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[170] flex items-center justify-center p-4 bg-[#232522]/60 backdrop-blur-sm font-sans">
          <div className="bg-[#F7F4ED] rounded-lg max-w-sm w-full shadow-2xl overflow-hidden border border-[#D6CCB9]">
            <div className="surface-dark bg-[#A63A32] text-[#F7F4ED] p-5 flex justify-between items-center">
              <h3 className="font-sans font-semibold text-sm uppercase flex items-center gap-2 text-[#F7F4ED]">
                <AlertTriangle size={18} className="text-[#F7F4ED]" /> Final Confirmation
              </h3>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="p-1 hover:bg-[#F7F4ED]/10 rounded-md text-[#F7F4ED] cursor-pointer"
                aria-label="Close account deletion modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {deleteError && (
                <div className="p-3 bg-[#A63A32]/10 border border-[#A63A32]/30 text-[#A63A32] text-xs font-semibold rounded-md">
                  {deleteError}
                </div>
              )}

              <p className="text-xs text-[#54524C] leading-relaxed">
                To confirm account erasure, type the verification keyword{' '}
                <span className="text-[#A63A32] font-semibold bg-[#A63A32]/10 px-1.5 py-0.5 border border-[#A63A32]/30 rounded">
                  DELETE
                </span>{' '}
                below:
              </p>

              <input
                type="text"
                placeholder="Type 'DELETE'"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="w-full px-4 py-2.5 bg-[#EAE4D9]/65 border border-[#A63A32]/40 rounded-md focus:outline-none focus:bg-[#F7F4ED] focus:border-[#A63A32] font-semibold tracking-wider text-center uppercase text-sm text-[#232522]"
              />

              <button
                onClick={handleDeleteAccountFinal}
                disabled={deleting || deleteConfirmText !== 'DELETE'}
                className="w-full bg-[#A63A32] hover:bg-[#8B2E27] disabled:opacity-35 text-[#F7F4ED] py-3 rounded-md text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
              >
                {deleting ? 'Deleting...' : 'Confirm Permanently Erase My Profile'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
