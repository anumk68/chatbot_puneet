import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
<<<<<<< HEAD
import { updateFormField } from "../../../../redux/form/actions";
import RichTextField from "../../../../components/RichTextField";
import ChatContainer from "../../../../chatbot/Chatcontainer";
import { Trash2, PlusCircle } from "lucide-react";
import { toast } from "react-toastify";
import axios from "axios";

import { toggleFormStatus, saveFormFields, deleteField } from "./services/preChatFormApi.js";
=======
import axios from "axios";
import { updateFormField } from "../../../../redux/form/actions";
import RichTextField from "../../../../components/RichTextField";
import Chatcontainer from "../../../../chatbot/Chatcontainer";
import { Trash2, PlusCircle } from "lucide-react";
import { toast } from "react-toastify";
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93

const PreChatForm = () => {
  const dispatch = useDispatch();
  const formData = useSelector((state) => state.form);
<<<<<<< HEAD
  const admin = useSelector((state) => state.auth.user);

  const [isEnabled, setIsEnabled] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isChanged, setIsChanged] = useState(false);

  const [localForm, setLocalForm] = useState({
    chatbot_id: admin?.chatbot_id || "",
    info: "",
    buttonText: "Start Chat",
    defaultFields: [
      { id: 1, type: "text", label: "Name", placeholder: "Enter your name", required: true },
      { id: 2, type: "text", label: "Email", placeholder: "Enter your email", required: true },
=======

  const [isEnabled, setIsEnabled] = useState(true);
  const [localForm, setLocalForm] = useState({
    websiteUrl: "",
    chatbotId: "",
    info: "",
    buttonText: "Start Chat",
    defaultFields: [
      {
        id: 1,
        type: "text",
        label: "Name",
        placeholder: "Enter your name",
        required: true,
        order: 1,
      },
      {
        id: 2,
        type: "text",
        label: "Email",
        placeholder: "Enter your email",
        required: true,
        order: 2,
      },
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    ],
    extraFields: [],
    ...formData,
  });

<<<<<<< HEAD
  // Detect changes
=======
  const [isChanged, setIsChanged] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingChatbot, setLoadingChatbot] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Detect unsaved changes
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  useEffect(() => {
    setIsChanged(JSON.stringify(formData) !== JSON.stringify(localForm));
  }, [formData, localForm]);

<<<<<<< HEAD
  // Fetch pre-chat form and status from DB
  useEffect(() => {
    if (!localForm.chatbot_id) return;

    const fetchForm = async () => {
      try {
        const res = await axios.get(`http://localhost:6001/api/prechat/form/${localForm.chatbot_id}`);
        if (res.data.success && res.data.form) {
          const form = res.data.form;

          const fields = form.fields.map(f => ({ ...f, required: f.required === 1 }));

          const defaultFields = fields.filter(f => f.label === "Name" || f.label === "Email");
          const extraFields = fields.filter(f => f.label !== "Name" && f.label !== "Email");

          setLocalForm(prev => ({
            ...prev,
            info: form.info,
            buttonText: form.button_text,
            defaultFields,
            extraFields,
          }));

          //  Toggle matches DB
          setIsEnabled(form.status === "enabled");
        } else {
          toast.error("Form not found");
          setIsEnabled(false);
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load pre-chat form");
        setIsEnabled(false);
      }
    };

    fetchForm();
  }, [localForm.chatbot_id]);

  // Toggle enable/disable
  const handleToggleEnable = async () => {
    try {
      const res = await toggleFormStatus(localForm.chatbot_id, !isEnabled);
      if (res.success) {
        setIsEnabled(res.status === "enabled");
        toast.success(`Form ${res.status}`);
      } else {
        toast.error(res.message || "Failed to update form status");
      }
    } catch (err) {
      console.error(err);
      toast.error("Error updating form status");
    }
  };

  // Field handlers
  const handleFieldChange = (field, value) => setLocalForm({ ...localForm, [field]: value });

  const handleEditField = (id, key, value) => {
    const update = (fields) => fields.map(f => (f.id === id ? { ...f, [key]: value } : f));
    setLocalForm({
      ...localForm,
      defaultFields: update(localForm.defaultFields),
      extraFields: update(localForm.extraFields),
    });
  };

=======
  // Load chatbot ID from cache
  useEffect(() => {
    const savedData = JSON.parse(localStorage.getItem("chatbotCache")) || {};
    const cachedEntry = savedData[localForm.websiteUrl];
    if (
      cachedEntry &&
      Date.now() - cachedEntry.timestamp < 2 * 24 * 60 * 60 * 1000
    ) {
      setLocalForm((prev) => ({ ...prev, chatbotId: cachedEntry.chatbotId }));
    }
  }, [localForm.websiteUrl]);

  // Fetch chatbot ID
  const fetchChatbotId = async () => {
    if (!localForm.websiteUrl) {
      toast.warn("Please enter a website URL first.");
      return;
    }

    try {
      setLoadingChatbot(true);
      const savedData = JSON.parse(localStorage.getItem("chatbotCache")) || {};
      const cachedEntry = savedData[localForm.websiteUrl];

      if (
        cachedEntry &&
        Date.now() - cachedEntry.timestamp < 2 * 24 * 60 * 60 * 1000
      ) {
        setLocalForm((prev) => ({ ...prev, chatbotId: cachedEntry.chatbotId }));
        toast.success(`Chatbot ID found: ${cachedEntry.chatbotId}`);
        return;
      }

      const res = await axios.get(`https://digirush.chat/api/get-websites`);
      if (res.data.success && Array.isArray(res.data.data)) {
        const foundSite = res.data.data.find(
          (site) =>
            site.website_url.toLowerCase() ===
            localForm.websiteUrl.trim().toLowerCase()
        );

        if (foundSite) {
          setLocalForm((prev) => ({
            ...prev,
            chatbotId: foundSite.chatbot_id,
          }));
          const updatedCache = {
            ...savedData,
            [localForm.websiteUrl]: {
              chatbotId: foundSite.chatbot_id,
              timestamp: Date.now(),
            },
          };
          localStorage.setItem("chatbotCache", JSON.stringify(updatedCache));
          toast.success(`Chatbot ID fetched: ${foundSite.chatbot_id}`);
        } else {
          toast.error("No chatbot found for this website URL.");
        }
      } else {
        toast.error("Invalid response from API.");
      }
    } catch (error) {
      console.error("Error fetching chatbot ID:", error);
      toast.error("Error fetching chatbot ID. Please try again.");
    } finally {
      setLoadingChatbot(false);
    }
  };

  // Fetch current form status from backend
  useEffect(() => {
    const fetchFormStatus = async () => {
      if (!localForm.chatbotId) return;
      try {
        const res = await axios.get(
          `https://digirush.chat/api/form-status?chatbot_id=${localForm.chatbotId}`
        );

        if (res.data && Array.isArray(res.data.data)) {
          const formEntry = res.data.data.find(
            (item) => item.chatbot_id === localForm.chatbotId
          );
          if (formEntry) {
            setIsEnabled(formEntry.status === "enabled");
          }
        }
      } catch (err) {
        console.error("Error fetching form status:", err);
      }
    };

    fetchFormStatus();
  }, [localForm.chatbotId]);

  // Handle toggle enable/disable
  const handleToggleEnable = async () => {
    const newStatus = !isEnabled;
    setIsEnabled(newStatus);

    if (!localForm.chatbotId) {
      toast.warn("Chatbot ID missing! Fetch it first.");
      return;
    }

    try {
      setUpdatingStatus(true);

      const payload = {
        chatbot_id: localForm.chatbotId,
        status: newStatus ? "enabled" : "disabled",
      };

      const res = await axios.post(
        `https://digirush.chat/api/${localForm.chatbotId}/form-status/update`,
        payload
      );

      if (res.data.success) {
        toast.success(
          `Pre-chat form has been ${newStatus ? "enabled" : "disabled"}!`
        );
      } else {
        toast.error(res.data.message || "Failed to update pre-chat status.");
      }
    } catch (err) {
      console.error("Status update error:", err);
      toast.error("Error updating pre-chat status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // --- Field Handlers ---
  const handleFieldChange = (field, value) =>
    setLocalForm({ ...localForm, [field]: value });

>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
  const handleAddField = (type) => {
    const newField = {
      id: Date.now(),
      type,
<<<<<<< HEAD
      label: type === "dropdown" ? "Select Option" : type === "phone" ? "Phone Number" : "New Field",
      placeholder: type === "dropdown" ? "Choose an option" : type === "phone" ? "Enter phone number" : "Enter text",
      options: type === "dropdown" ? ["Option 1"] : [],
      required: false,
    };
    setLocalForm({ ...localForm, extraFields: [...localForm.extraFields, newField] });
=======
      label:
        type === "dropdown"
          ? "Select Option"
          : type === "phone"
          ? "Phone Number"
          : "New Field",
      placeholder:
        type === "dropdown"
          ? "Choose an option"
          : type === "phone"
          ? "Enter phone number"
          : "Enter text",
      required: false,
      options: type === "dropdown" ? ["Option 1", "Option 2"] : [],
      order: localForm.defaultFields.length + localForm.extraFields.length + 1,
    };
    setLocalForm({
      ...localForm,
      extraFields: [...localForm.extraFields, newField],
    });
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    toast.info(`${type} field added`);
  };

  const handleRemoveField = async (id) => {
<<<<<<< HEAD
    if (!window.confirm("Delete this field?")) return;
    try {
      await deleteField(localForm.chatbot_id, id);
      setLocalForm({
        ...localForm,
        extraFields: localForm.extraFields.filter(f => f.id !== id),
        defaultFields: localForm.defaultFields.filter(f => f.id !== id),
      });
      toast.success("Field deleted");
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete field.");
    }
  };

  const handleSaveChanges = async () => {
    if (!localForm.chatbot_id) return toast.warn("Chatbot ID missing!");
    try {
      setSaving(true);
      const res = await saveFormFields(localForm.chatbot_id, localForm);
      if (res.success) {
        toast.success("Pre-chat form saved!");
        Object.keys(localForm).forEach(key => dispatch(updateFormField(key, localForm[key])));
        setIsChanged(false);
      } else toast.error(res.message || "Failed to save form.");
    } catch (err) {
      console.error(err);
      toast.error("Error saving form.");
=======
    try {
      const fieldExistsInBackend = Number.isInteger(id);
      if (!window.confirm("Are you sure you want to delete this field?"))
        return;

      if (localForm.chatbotId && fieldExistsInBackend) {
        const res = await axios.delete(
          `https://digirush.chat/api/${localForm.chatbotId}/form-fields/${id}`
        );
        if (res.data.success) toast.success("Field deleted successfully!");
        else toast.error(res.data.message || "Failed to delete field");
      }

      setLocalForm({
        ...localForm,
        extraFields: localForm.extraFields.filter((f) => f.id !== id),
        defaultFields: localForm.defaultFields.filter((f) => f.id !== id),
      });
    } catch (err) {
      console.error("Error deleting field:", err);
      toast.error("Error deleting field!");
    }
  };

  const handleEditField = (id, key, value) => {
    const updatedExtra = localForm.extraFields.map((f) =>
      f.id === id ? { ...f, [key]: value } : f
    );
    const updatedDefault = localForm.defaultFields.map((f) =>
      f.id === id ? { ...f, [key]: value } : f
    );
    setLocalForm({
      ...localForm,
      extraFields: updatedExtra,
      defaultFields: updatedDefault,
    });
  };

  // Save Form Fields
  const handleSaveChanges = async () => {
    if (!localForm.chatbotId) {
      toast.warn("Chatbot ID is missing! Fetch it first.");
      return;
    }

    try {
      setSaving(true);

      const fields = [...localForm.defaultFields, ...localForm.extraFields]
        .filter((f) => f.label?.trim())
        .map((f, index) => ({
          type: f.type?.trim() || "text",
          label: f.label?.trim() || `Field ${index + 1}`,
          placeholder: f.placeholder?.trim() || "",
          required: !!f.required,
          order: index + 1,
        }));

      if (fields.length === 0) {
        toast.error("Please add at least one valid field!");
        setSaving(false);
        return;
      }

      const payload = {
        chatbot_id: localForm.chatbotId,
        info: localForm.info?.trim() || "Let's chat! Fill in your details.",
        button_text: localForm.buttonText?.trim() || "Start Chat",
        fields,
      };

      const res = await axios.post(
        `https://digirush.chat/api/${localForm.chatbotId}/form-fields`,
        payload
      );

      if (res.data.success) {
        toast.success("Pre-chat form saved successfully!");
        Object.keys(localForm).forEach((key) =>
          dispatch(updateFormField(key, localForm[key]))
        );
        setIsChanged(false);
      } else {
        toast.error("Validation failed! Please check fields.");
        console.error("Backend errors:", res.data.errors);
      }
    } catch (err) {
      console.error("Save Error:", err);
      toast.error("Error saving form!");
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setLocalForm(formData);
    setIsChanged(false);
    toast.info("Changes canceled");
  };

<<<<<<< HEAD
  if (isEnabled === null) return <div>Loading...</div>;

  return (
    <div className="flex min-h-screen bg-white relative">
      {/* Left Panel */}
      <div className="w-[60%] p-6 border-r border-gray-300 overflow-auto">
        <div className="flex items-center justify-between mb-6">
          <span className="font-medium text-gray-700">Enable Pre-Chat Form</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={isEnabled} onChange={handleToggleEnable} className="sr-only peer" />
            <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-blue-600 transition"></div>
            <div className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition ${isEnabled ? "translate-x-5" : ""}`}></div>
          </label>
        </div>

        {isEnabled && (
          <>
            <RichTextField label="Information" value={localForm.info} onChange={html => handleFieldChange("info", html)} />

            {[...localForm.defaultFields, ...localForm.extraFields].map(field => (
              <div key={field.id} className="border border-gray-300 rounded-lg p-4 mt-4 bg-white mb-4">
                <div className="flex justify-between items-center mb-2">
                  <input
                    type="text"
                    className="p-1 w-full focus:outline-none font-medium"
                    value={field.label}
                    onChange={e => handleEditField(field.id, "label", e.target.value)}
                  />
                  <button onClick={() => handleRemoveField(field.id)} className="text-red-500 hover:text-red-700 ml-2">
=======
  return (
    <div className="flex min-h-screen bg-white relative">
      {/* Left Section */}
      <div className="w-[60%] p-6 border-r border-gray-300 overflow-auto">
        {/* Enable Toggle */}
        <div className="flex items-center justify-between mb-6">
          <span className="font-medium text-gray-700">Enable Pre-Chat Form</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isEnabled}
              onChange={handleToggleEnable}
              disabled={updatingStatus}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-blue-600 transition"></div>
            <div
              className={`absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition ${
                isEnabled ? "translate-x-5" : ""
              }`}
            ></div>
          </label>
        </div>

        {/* Website URL */}
        <div className="mb-4 flex gap-2">
          <input
            type="text"
            placeholder="Enter website URL"
            value={localForm.websiteUrl}
            onChange={(e) => handleFieldChange("websiteUrl", e.target.value)}
            className="border p-2 rounded w-full"
          />
          <button
            onClick={fetchChatbotId}
            disabled={loadingChatbot}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            {loadingChatbot ? "Fetching..." : "Fetch Chatbot ID"}
          </button>
        </div>

        <p className="text-sm mb-4">
          <strong>Chatbot ID:</strong> {localForm.chatbotId || "Not fetched"}
        </p>

        {/* Show Form Only When Enabled */}
        {isEnabled && (
          <>
            <RichTextField
              label="Information"
              value={localForm.info}
              placeholder="Let’s chat! Fill in a few details to get started."
              onChange={(html) => handleFieldChange("info", html)}
            />
            {localForm.defaultFields.map((field) => (
              <div
                key={field.id}
                className="flex items-start justify-between gap-2 border p-3 rounded-md bg-gray-50 mt-2"
              >
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={field.placeholder}
                    onChange={(e) =>
                      handleEditField(field.id, "placeholder", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md p-2 text-sm"
                  />
                </div>
              </div>
            ))}

            {localForm.extraFields.map((field) => (
              <div
                key={field.id}
                className="flex flex-col border p-3 rounded-md bg-gray-50 mt-2"
              >
                <div className="flex justify-between items-center mb-2">
                  <input
                    type="text"
                    className="border-b text-sm p-1 w-full focus:outline-none"
                    value={field.label}
                    onChange={(e) =>
                      handleEditField(field.id, "label", e.target.value)
                    }
                  />
                  <button
                    onClick={() => handleRemoveField(field.id)}
                    className="text-red-500 hover:text-red-700 ml-2"
                  >
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
                    <Trash2 size={18} />
                  </button>
                </div>

                {field.type === "dropdown" ? (
                  <div className="space-y-2">
                    {field.options.map((opt, i) => (
<<<<<<< HEAD
                      <div key={i} className="flex items-center gap-2">
                        <input
                          type="text"
                          value={opt}
                          onChange={e => {
                            const newOpt = [...field.options];
                            newOpt[i] = e.target.value;
                            handleEditField(field.id, "options", newOpt);
                          }}
                          className="flex-1 border border-gray-300 rounded-md p-2 text-sm"
                        />
                        <button
                          onClick={() => handleEditField(field.id, "options", field.options.filter((_, idx) => idx !== i))}
                          className="text-red-500 hover:text-red-700"
                        >✕</button>
                      </div>
                    ))}
                    <button
                      onClick={() => handleEditField(field.id, "options", [...field.options, `Option ${field.options.length + 1}`])}
                      className="mt-1 text-blue-600 hover:text-blue-800 text-sm"
                    >+ Add Option</button>
                  </div>
                ) : (
                  <input
                    type={field.type === "phone" ? "tel" : "text"}
                    value={field.placeholder}
                    onChange={e => handleEditField(field.id, "placeholder", e.target.value)}
                    className="w-full border border-gray-300 rounded-md p-2 text-sm"
=======
                      <input
                        key={i}
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const newOptions = [...field.options];
                          newOptions[i] = e.target.value;
                          handleEditField(field.id, "options", newOptions);
                        }}
                        className="w-full border-gray-300 rounded-md p-2 text-sm"
                      />
                    ))}
                  </div>
                ) : (
                  <input
                    type="text"
                    value={field.placeholder}
                    onChange={(e) =>
                      handleEditField(field.id, "placeholder", e.target.value)
                    }
                    className="w-full border-gray-300 rounded-md p-2 text-sm"
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
                  />
                )}
              </div>
            ))}

<<<<<<< HEAD
            <div className="mt-4 border-t pt-4 flex gap-3">
              <button onClick={() => handleAddField("text")} className="flex items-center gap-1 text-blue-600 hover:text-blue-800"><PlusCircle size={16} /> Text</button>
              <button onClick={() => handleAddField("phone")} className="flex items-center gap-1 text-blue-600 hover:text-blue-800"><PlusCircle size={16} /> Phone</button>
              <button onClick={() => handleAddField("dropdown")} className="flex items-center gap-1 text-blue-600 hover:text-blue-800"><PlusCircle size={16} /> Dropdown</button>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Button Text</label>
              <input type="text" value={localForm.buttonText} onChange={e => handleFieldChange("buttonText", e.target.value)} className="border-gray-300 rounded-md p-2 text-sm w-full" />
            </div>

            {isChanged && (
              <div className="flex gap-3 mt-6">
                <button onClick={handleSaveChanges} disabled={saving} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">{saving ? "Saving..." : "Save Changes"}</button>
                <button onClick={handleCancel} className="bg-gray-200 px-4 py-2 rounded-md hover:bg-gray-300">Cancel</button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Right Panel Preview */}
=======
            {/* Add Fields */}
            <div className="mt-4 border-t pt-4">
              <h3 className="text-sm font-medium text-gray-700 mb-2">
                Add Elements
              </h3>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleAddField("text")}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                >
                  <PlusCircle size={16} /> Text Field
                </button>
                <button
                  onClick={() => handleAddField("phone")}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                >
                  <PlusCircle size={16} /> Phone
                </button>
                <button
                  onClick={() => handleAddField("dropdown")}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                >
                  <PlusCircle size={16} /> Dropdown
                </button>
              </div>
            </div>

            {/* Button Text */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Button Text
              </label>
              <input
                type="text"
                value={localForm.buttonText}
                onChange={(e) =>
                  handleFieldChange("buttonText", e.target.value)
                }
                className="border-gray-300 rounded-md p-2 text-sm w-full"
              />
            </div>
          </>
        )}

        {/* Save / Cancel Buttons */}
        {isChanged && (
          <div className="flex gap-3 mt-6">
            <button
              onClick={handleSaveChanges}
              disabled={saving}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              onClick={handleCancel}
              className="bg-gray-200 px-4 py-2 rounded-md hover:bg-gray-300 text-sm"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Right Section - Preview */}
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
      {isEnabled && (
        <div className="w-[40%] p-6 flex justify-center items-left">
          <div className="bg-gray-200 p-4 rounded-3xl shadow-lg border-4 border-gray-300 w-[320px] h-[550px] flex flex-col items-center relative">
            <div className="w-24 h-2 bg-black rounded-full absolute top-2"></div>
            <div className="mt-6 bg-white w-full h-full rounded-2xl overflow-y-auto p-4">
<<<<<<< HEAD
              <h2 className="text-center text-lg font-semibold mb-4">Chat Preview</h2>
              <div className="text-sm">
                <p className="text-gray-600 mb-2"><strong>Info:</strong> {localForm.info}</p>
                {[...localForm.defaultFields, ...localForm.extraFields].map(field => (
                  <p key={field.id} className="text-gray-600 mb-2"><strong>{field.label}:</strong> {field.placeholder}</p>
                ))}
              </div>
              <div className="mt-6 flex justify-center">
                <button className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 text-sm shadow">{localForm.buttonText}</button>
=======
              <h2 className="text-center text-lg font-semibold mb-4">
                Chat Preview
              </h2>
              <div className="text-sm">
                <p className="text-gray-600 mb-2">
                  <strong>Info:</strong> {localForm.info}
                </p>
                {[...localForm.defaultFields, ...localForm.extraFields].map(
                  (field) => (
                    <p key={field.id} className="text-gray-600 mb-2">
                      <strong>{field.label}:</strong> {field.placeholder}
                    </p>
                  )
                )}
              </div>

              <div className="mt-6 flex justify-center">
                <button className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 text-sm shadow">
                  {localForm.buttonText || "Start Chat"}
                </button>
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
              </div>
            </div>
          </div>
        </div>
      )}

<<<<<<< HEAD
      <ChatContainer formData={localForm} previewMode={true} />
=======
      {/* Chatcontainer Preview */}
      <div className="mt-6">
        <Chatcontainer formData={localForm} previewMode={true} />
      </div>
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
    </div>
  );
};

export default PreChatForm;
